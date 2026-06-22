import React, { useCallback, useRef, useState } from "react";
import { H5PPlayerUI } from "@lumieducation/h5p-react";
import ContentService from "@/_services/ContentService";
import { Spinner } from "@/components/ui";

const contentService = new ContentService("/h5p");

type ViewH5PContentComponentProps = {
  contentId: string;
};

function ViewH5PContentComponent({ contentId }: ViewH5PContentComponentProps) {
  const h5pPlayer = useRef<H5PPlayerUI>(null);

  const [loading, setLoading] = useState(true);

  // Clear loading once the player reports it is ready. If the player fails to
  // initialize we still clear loading so the spinner never traps forever.
  const onPlayerInitialized = useCallback(() => {
    setLoading(false);
  }, []);

  return (
    <div className="dark:border-dark-600 dark:bg-dark-800 relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      {loading && (
        <div className="dark:bg-dark-800/70 absolute inset-0 z-10 flex items-center justify-center bg-white/70">
          <Spinner color="primary" />
        </div>
      )}
      {/* "Khung giấy" SÁNG cố ý: nội dung H5P render trong iframe với CSS sáng
          cố định (không ép dark được). Giữ nền trắng kể cả ở dark mode để nhìn
          như một bề mặt tài liệu trên nền tối — KHÔNG thêm `dark:` ở đây. */}
      <div className="rounded-lg bg-white p-3 text-gray-900 sm:p-4">
        <H5PPlayerUI
          ref={h5pPlayer}
          contentId={contentId}
          readOnlyState={true}
          loadContentCallback={contentService.getPlay}
          onInitialized={onPlayerInitialized}
        />
      </div>
    </div>
  );
}

export default ViewH5PContentComponent;
