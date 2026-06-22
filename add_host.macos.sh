#!/bin/bash

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m'

# Error handling
trap 'handle_error $? $LINENO' ERR
trap 'handle_interrupt' INT TERM

handle_error() {
    local exit_code=$1
    local line_number=$2
    print_color $RED "❌ Error occurred at line $line_number with exit code $exit_code"
    print_color $YELLOW "Please check the operation and try again."
    echo
    print_color $YELLOW "Press any key to continue..."
    read -n 1 -s
}

handle_interrupt() {
    echo
    print_color $YELLOW "⚠️  Operation interrupted by user."
    print_color $CYAN "Goodbye!"
    exit 0
}

HOSTS_FILE="/etc/hosts"

print_color() {
    local color=$1
    local text=$2
    echo -e "${color}${text}${NC}"
}

print_header() {
    clear
    print_color $CYAN "================================================================"
    print_color $WHITE "                    HOSTS FILE MANAGER"
    print_color $CYAN "================================================================"
    echo
}

print_separator() {
    print_color $CYAN "----------------------------------------------------------------"
}

check_hosts_file() {
    if [ ! -f "$HOSTS_FILE" ]; then
        print_color $RED "❌ Error: Hosts file $HOSTS_FILE does not exist!"
        return 1
    fi
    
    if [ ! -r "$HOSTS_FILE" ]; then
        print_color $RED "❌ Error: Cannot read hosts file $HOSTS_FILE!"
        print_color $YELLOW "Try running with sudo privileges."
        return 1
    fi
    
    return 0
}

check_sudo() {
    if ! sudo -n true 2>/dev/null; then
        print_color $YELLOW "🔐 This operation requires sudo privileges."
        print_color $YELLOW "You may be prompted for your password."
        echo
        if ! sudo -v; then
            print_color $RED "❌ Error: Failed to obtain sudo privileges!"
            return 1
        fi
    fi
    return 0
}

backup_hosts() {
    local backup_file="$HOSTS_FILE.backup.$(date +%Y%m%d_%H%M%S)"
    
    if ! check_sudo; then
        return 1
    fi
    
    print_color $YELLOW "Creating backup: $backup_file"
    
    if sudo cp "$HOSTS_FILE" "$backup_file" 2>/dev/null; then
        print_color $GREEN "✓ Backup created successfully!"
    else
        print_color $RED "❌ Error: Failed to create backup!"
        print_color $YELLOW "Operation cancelled for safety."
        return 1
    fi
    echo
}

remove_entry() {
    local domain="$1"
    
    if [ -z "$domain" ]; then
        print_color $RED "❌ Error: Domain is required for remove operation"
        return 1
    fi
    
    if [[ ! "$domain" =~ ^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$ ]]; then
        print_color $RED "❌ Error: Invalid domain format: $domain"
        return 1
    fi
    
    if ! check_hosts_file; then
        return 1
    fi
    
    print_color $YELLOW "Processing removal for domain: $domain"
    
    if grep -q "$domain" "$HOSTS_FILE" 2>/dev/null; then
        print_color $YELLOW "Found existing entry for $domain, removing..."
        
        if ! check_sudo; then
            return 1
        fi
        
        if sudo sed -i '' "/$domain/d" "$HOSTS_FILE" 2>/dev/null; then
            print_color $GREEN "✓ Successfully removed entries for $domain"
        else
            print_color $RED "❌ Error: Failed to remove entries for $domain"
            return 1
        fi
    else
        print_color $YELLOW "No existing entry found for $domain"
    fi
    echo
}

validate_ip() {
    local ip="$1"
    local stat=1
    
    if [[ $ip =~ ^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$ ]]; then
        OIFS=$IFS
        IFS='.'
        ip=($ip)
        IFS=$OIFS
        [[ ${ip[0]} -le 255 && ${ip[1]} -le 255 && ${ip[2]} -le 255 && ${ip[3]} -le 255 ]]
        stat=$?
    fi
    return $stat
}

add_entry() {
    local ip="$1"
    local domain="$2"
    
    if [ -z "$ip" ] || [ -z "$domain" ]; then
        print_color $RED "❌ Error: Both IP and domain are required"
        return 1
    fi
    
    if ! validate_ip "$ip"; then
        print_color $RED "❌ Error: Invalid IP address format: $ip"
        return 1
    fi
    
    if [[ ! "$domain" =~ ^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$ ]]; then
        print_color $RED "❌ Error: Invalid domain format: $domain"
        return 1
    fi
    
    if ! check_hosts_file; then
        return 1
    fi
    
    local entry="$ip $domain"
    print_color $YELLOW "Adding entry for domain: $domain"
    
    if grep -q "$domain" "$HOSTS_FILE" 2>/dev/null; then
        print_color $YELLOW "Warning: Entry for $domain already exists in hosts file"
        local current_entry=$(grep "$domain" "$HOSTS_FILE" | head -1)
        print_color $WHITE "Current entry: $current_entry"
        echo
        read -p "Do you want to replace it? (y/n): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            if ! remove_entry "$domain"; then
                print_color $RED "❌ Error: Failed to remove existing entry"
                return 1
            fi
        else
            print_color $YELLOW "Skipping add operation for $domain"
            echo
            return 0
        fi
    fi
    
    if ! check_sudo; then
        return 1
    fi
    
    print_color $YELLOW "Adding new entry: $entry"
    if echo "$entry" | sudo tee -a "$HOSTS_FILE" > /dev/null 2>&1; then
        print_color $GREEN "✓ Successfully added: $entry"
    else
        print_color $RED "❌ Error: Failed to add entry to hosts file"
        return 1
    fi
    echo
}

show_all_entries() {
    print_header
    print_color $WHITE "ALL HOSTS FILE ENTRIES:"
    print_separator
    
    if ! check_hosts_file; then
        return 1
    fi
    
    print_color $CYAN "ALL ENTRIES IN HOSTS FILE:"
    echo
    
    local count=0
    if [ -r "$HOSTS_FILE" ]; then
        while IFS= read -r line || [ -n "$line" ]; do
            if [[ ! "$line" =~ ^[[:space:]]*# ]] && [[ -n "$line" ]] && [[ ! "$line" =~ ^[[:space:]]*$ ]]; then
                # Skip localhost and broadcasthost entries
                if [[ "$line" =~ localhost ]] || [[ "$line" =~ broadcasthost ]] || [[ "$line" =~ ^127\.0\.0\.1 ]] || [[ "$line" =~ ^::1 ]] || [[ "$line" =~ ^255\.255\.255\.255 ]]; then
                    continue
                fi
                ((count++))
                print_color $WHITE "$count. $line"
            fi
        done < "$HOSTS_FILE"
    else
        print_color $RED "❌ Error: Cannot read hosts file"
        return 1
    fi
    
    if [ $count -eq 0 ]; then
        print_color $YELLOW "No entries found in hosts file."
    fi
    
    echo
    print_separator
}

add_custom_entry() {
    set +e
    
    while true; do
        print_header
        print_color $WHITE "ADD ENTRY:"
        print_separator
        
        if ! check_hosts_file; then
            set -e
            return 1
        fi
    
        print_color $CYAN "CURRENT HOSTS ENTRIES:"
        echo
    
        local count=0
        if [ -r "$HOSTS_FILE" ]; then
            while IFS= read -r line || [ -n "$line" ]; do
                if [[ ! "$line" =~ ^[[:space:]]*# ]] && [[ -n "$line" ]] && [[ ! "$line" =~ ^[[:space:]]*$ ]]; then
                    # Skip localhost and broadcasthost entries
                    if [[ "$line" =~ localhost ]] || [[ "$line" =~ broadcasthost ]] || [[ "$line" =~ ^127\.0\.0\.1 ]] || [[ "$line" =~ ^::1 ]] || [[ "$line" =~ ^255\.255\.255\.255 ]]; then
                        continue
                    fi
                    ((count++))
                    print_color $WHITE "$count. $line"
                fi
            done < "$HOSTS_FILE"
        else
            print_color $RED "❌ Error: Cannot read hosts file"
            set -e
            return 1
        fi
    
        if [ $count -eq 0 ]; then
            print_color $YELLOW "No entries found in hosts file."
        fi
        
        echo
        print_separator
        print_color $WHITE "ADD NEW ENTRY:"
        echo
        
        local ip=""
        while true; do
            read -p "Enter IP address (or 'q' to quit): " ip
            
            if [[ "$ip" == "q" || "$ip" == "Q" ]]; then
                print_color $YELLOW "Returning to main menu..."
                set -e
                return 0
            fi
            
            if [ -z "$ip" ]; then
                print_color $RED "❌ IP address cannot be empty!"
                continue
            fi
            
            if ! validate_ip "$ip"; then
                print_color $RED "❌ Invalid IP address format: $ip"
                print_color $YELLOW "Please enter a valid IPv4 address (e.g., 192.168.1.1)"
                continue
            fi
            
            break
        done
        
        local domain=""
        while true; do
            read -p "Enter domain name (or 'q' to quit): " domain
            
            if [[ "$domain" == "q" || "$domain" == "Q" ]]; then
                print_color $YELLOW "Returning to main menu..."
                set -e
                return 0
            fi
            
            if [ -z "$domain" ]; then
                print_color $RED "❌ Domain name cannot be empty!"
                continue
            fi
            
            if [[ ! "$domain" =~ ^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$ ]]; then
                print_color $RED "❌ Invalid domain format: $domain"
                print_color $YELLOW "Please enter a valid domain name (e.g., example.com)"
                continue
            fi
            
            break
        done
    
    echo
    print_color $CYAN "📝 Summary:"
    print_color $WHITE "IP Address: $ip"
    print_color $WHITE "Domain: $domain"
    echo
    
    # Confirmation
    while true; do
        read -p "Proceed with adding this entry? (y/n/q): " -n 1 -r
        echo
        
        if [[ $REPLY =~ ^[Qq]$ ]]; then
            print_color $YELLOW "Returning to main menu..."
            set -e
            return 0
        elif [[ $REPLY =~ ^[Yy]$ ]]; then
            break
        elif [[ $REPLY =~ ^[Nn]$ ]]; then
            print_color $YELLOW "Operation cancelled."
            break
        else
            print_color $RED "❌ Please enter 'y' for yes, 'n' for no, or 'q' to quit."
        fi
    done
    
    # Re-enable strict mode for operations
    set -e
    
    # Only proceed if user confirmed with Y
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        # Create backup and add entry
        if backup_hosts; then
            if add_entry "$ip" "$domain"; then
                print_color $GREEN "✅ Entry added successfully!"
            else
                print_color $RED "❌ Failed to add entry!"
            fi
        else
            print_color $RED "❌ Failed to create backup. Operation cancelled for safety."
        fi
    fi
    
    # Ask if user wants to continue (default is continue)
    echo
    print_color $CYAN "Press any key to add another entry, or 'Q' to return to main menu: "
    read -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Qq]$ ]]; then
        print_color $CYAN "Returning to main menu..."
        set -e
        return 0
    fi
    
    # Continue the loop for another addition
    set +e
    done
}

remove_custom_entry() {
    set +e
    
    while true; do
        print_header
        print_color $WHITE "REMOVE ENTRY:"
        print_separator
        
        # Check hosts file access
        if ! check_hosts_file; then
            set -e
            return 1
        fi
    
    # Show current entries
    print_color $CYAN "CURRENT HOSTS ENTRIES:"
    echo
    
    # Collect all domains from hosts file
    local domains=()
    local lines=()
    local count=0
    
    if [ -r "$HOSTS_FILE" ]; then
        while IFS= read -r line || [ -n "$line" ]; do
            # Skip empty lines and comments
            if [[ ! "$line" =~ ^[[:space:]]*# ]] && [[ -n "$line" ]] && [[ ! "$line" =~ ^[[:space:]]*$ ]]; then
                # Skip localhost and broadcasthost entries
                if [[ "$line" =~ localhost ]] || [[ "$line" =~ broadcasthost ]] || [[ "$line" =~ ^127\.0\.0\.1 ]] || [[ "$line" =~ ^::1 ]] || [[ "$line" =~ ^255\.255\.255\.255 ]]; then
                    continue
                fi
                # Extract domain from line (second field)
                local domain=$(echo "$line" | awk '{print $2}' 2>/dev/null)
                if [[ -n "$domain" ]]; then
                    ((count++))
                    domains+=("$domain")
                    lines+=("$line")
                    print_color $WHITE "$count. $line"
                fi
            fi
        done < "$HOSTS_FILE"
    else
        print_color $RED "❌ Error: Cannot read hosts file"
        set -e
        return 1
    fi
    
    if [ $count -eq 0 ]; then
        print_color $YELLOW "No entries found in hosts file."
        echo
        print_color $YELLOW "Press any key to return to main menu..."
        read -n 1 -s
        set -e
        return 0
    fi
    
    echo
    print_separator
    print_color $WHITE "OPTIONS:"
    print_color $GREEN "• Enter number (1-$count) to select entry"
    print_color $GREEN "• Enter domain name directly"
    print_color $GREEN "• Enter 'q' to quit"
    echo
    
    # Get user choice
    local choice=""
    while true; do
        read -p "Your choice: " choice
        
        # Check for quit
        if [[ "$choice" == "q" || "$choice" == "Q" ]]; then
            print_color $YELLOW "Returning to main menu..."
            set -e
            return 0
        fi
        
        # Check if empty
        if [ -z "$choice" ]; then
            print_color $RED "❌ Please enter a valid choice!"
            continue
        fi
        
        # Valid choice, break the loop
        break
    done
    
    local domain_to_remove=""
    local selected_line=""
    
    # Check if choice is a number
    if [[ "$choice" =~ ^[0-9]+$ ]]; then
        if [ "$choice" -ge 1 ] && [ "$choice" -le "$count" ]; then
            domain_to_remove="${domains[$((choice-1))]}"
            selected_line="${lines[$((choice-1))]}"
            print_color $CYAN "Selected entry: $selected_line"
        else
            print_color $RED "❌ Invalid number! Please enter a number between 1 and $count."
            continue
        fi
    else
        if [[ ! "$choice" =~ ^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$ ]]; then
            print_color $RED "❌ Invalid domain format: $choice"
            continue
        fi
        
        domain_to_remove="$choice"
        
        if ! grep -q "$domain_to_remove" "$HOSTS_FILE" 2>/dev/null; then
            print_color $RED "❌ Domain '$domain_to_remove' not found in hosts file!"
            continue
        fi
        
        selected_line=$(grep "$domain_to_remove" "$HOSTS_FILE" | head -1)
        print_color $CYAN "Found entry: $selected_line"
    fi
    
    # Confirm removal
    echo
    print_color $YELLOW "⚠️  Are you sure you want to remove this entry?"
    print_color $WHITE "Domain: $domain_to_remove"
    if [[ -n "$selected_line" ]]; then
        print_color $WHITE "Full entry: $selected_line"
    fi
    echo
    
    # Confirmation with quit option
    while true; do
        read -p "Confirm removal? (Y/N/Q): " -n 1 -r
        echo
        
        if [[ $REPLY =~ ^[Qq]$ ]]; then
            print_color $YELLOW "Returning to main menu..."
            set -e
            return 0
        elif [[ $REPLY =~ ^[Yy]$ ]]; then
            break
        elif [[ $REPLY =~ ^[Nn]$ ]]; then
            print_color $YELLOW "Removal cancelled."
            break
        else
            print_color $RED "❌ Please press 'Y' for yes, 'N' for no, or 'Q' to quit"
        fi
    done
    
    # Re-enable strict mode for operations
    set -e
    
    # Only proceed if user confirmed with Y
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo
        print_color $CYAN "🔄 Processing removal..."
        
        # Create backup and remove entry
        if backup_hosts; then
            if remove_entry "$domain_to_remove"; then
                print_color $GREEN "✅ Entry removed successfully!"
            else
                print_color $RED "❌ Failed to remove entry!"
            fi
        else
            print_color $RED "❌ Failed to create backup. Operation cancelled for safety."
        fi
    fi
    
    # Ask if user wants to continue (default is continue)
    echo
    print_color $CYAN "Press any key to remove another entry, or 'Q' to return to main menu: "
    read -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Qq]$ ]]; then
        print_color $CYAN "Returning to main menu..."
        set -e
        return 0
    fi
    
    # Continue the loop for another removal
    set +e
    done
}

show_menu() {
    print_header
    print_color $WHITE "Select an option:"
    echo
    print_color $GREEN "1. Show all hosts entries"
    print_color $GREEN "2. Add entry"
    print_color $GREEN "3. Remove entry"
    print_color $RED "0. Exit"
    echo
    print_separator
}

pause() {
    echo
    print_color $YELLOW "Press any key to continue..."
    read -n 1 -s
}

main() {
    set +e
    
    print_color $CYAN "🔍 Performing system checks..."
    
    if ! check_hosts_file; then
        print_color $RED "❌ Cannot proceed without a valid hosts file."
        exit 1
    fi
    
    if [ "$EUID" -eq 0 ]; then
        print_color $RED "⚠️  Warning: Running as root. Be careful with modifications."
        echo
    fi
    
    print_color $GREEN "✓ System checks passed!"
    sleep 1
    
    while true; do
        show_menu
        
        local choice=""
        while [[ ! "$choice" =~ ^[0-3]$ ]]; do
            read -p "Enter your choice [0-3]: " choice
            if [[ ! "$choice" =~ ^[0-3]$ ]]; then
                print_color $RED "❌ Invalid option. Please enter a number between 0-3."
                echo
            fi
        done
        
        set -e
        
        case $choice in
            1)
                show_all_entries
                pause
                ;;
            2)
                add_custom_entry
                ;;
            3)
                remove_custom_entry
                ;;
            0)
                print_color $CYAN "👋 Goodbye!"
                exit 0
                ;;
        esac
        
        set +e
    done
}

if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
