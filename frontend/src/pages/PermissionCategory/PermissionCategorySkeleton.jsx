import React from "react";
import MainContentWrapper from "../common/MainContentWrapper";
import SkeletonBox from "../common/SkeletonBox";

const PermissionCategorySkeleton = () => {
  return (
    <MainContentWrapper>
      {/* Content Section */}
      <div className="mt-4 grid custom-gap-14 rounded-[clamp(4px,2vw,10px)] bg-white dark:bg-black shadow-[0px_6px_15px_-2px_#10182814] custom-p-14">
        <div className="p-[clamp(6px,2vw,14px)] space-y-4">
          {/* Record Count */}
          <div className="flex items-center gap-3">
            <SkeletonBox className="h-4 w-40" />
            <SkeletonBox className="h-5 w-10 rounded-full" />
          </div>

          {/* Table Skeleton */}
          <div className="mt-6 border rounded-lg overflow-hidden">
            {/* Table Header */}
            <div className="bg-primary-50 dark:bg-neutral-900 grid grid-cols-5 gap-3 p-3">
              {[...Array(5)].map((_, i) => (
                <SkeletonBox key={i} className="h-4 w-24" />
              ))}
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {[...Array(5)].map((_, rowIndex) => (
                <div
                  key={rowIndex}
                  className="grid grid-cols-5 gap-3 p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition"
                >
                  {[...Array(4)].map((_, cellIndex) => (
                    <SkeletonBox
                      key={cellIndex}
                      className="h-4 w-28 rounded-sm"
                    />
                  ))}
                  <SkeletonBox className="h-8 w-8 rounded-md" />
                </div>
              ))}
            </div>
          </div>

          {/* Pagination */}
          <div className="flex justify-end gap-2 mt-6">
            {[...Array(3)].map((_, i) => (
              <SkeletonBox key={i} className="h-8 w-8 rounded-md" />
            ))}
          </div>
        </div>
      </div>
    </MainContentWrapper>
  );
};

export default PermissionCategorySkeleton;
