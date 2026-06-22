import React from "react";

interface TitlePageProps {
  title: string;
  icon: string;
}

const TitlePage = ({ title, icon }: TitlePageProps) => {
  return (
    <div className="mb-6 flex items-center space-x-3">
      <div>
        <img src={icon} alt="Management Account Icon" className="bg-white" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {title}
      </h1>
    </div>
  );
};

export default TitlePage;
