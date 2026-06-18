import React from "react";
import MainContentWrapper from "../common/MainContentWrapper";
import SkeletonBox from "../common/SkeletonBox";

const PermissionCategoryDetailSkeleton = () => {
  return (
    <MainContentWrapper>
      {/* Sticky Header */}
      <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white dark:bg-black z-10">
        <div className="flex items-center gap-3">
          <SkeletonBox className="h-6 w-6 rounded-full" />
          <SkeletonBox className="h-5 w-48" />
        </div>
      </div>

      {/* General Information */}
      <div className="mt-4 bg-white dark:bg-black p-4 rounded-lg shadow-sm">
        <SkeletonBox className="h-5 w-40 mb-4" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-3 border-b pb-3">
            <SkeletonBox className="h-4 w-32" />
            <SkeletonBox className="h-5 w-56" />
          </div>
        </div>
      </div>

      {/* Permissions Section */}
      <div className="mt-4 bg-white dark:bg-black p-4 rounded-lg shadow-sm">
        <SkeletonBox className="h-5 w-48 mb-4" />
        <div className="flex justify-between items-center mb-3">
          <SkeletonBox className="h-4 w-40" />
          <SkeletonBox className="h-5 w-10 rounded-full" />
        </div>

        {/* Search Bar */}
        <SkeletonBox className="h-10 w-full mb-4 rounded-md" />

        {/* Permissions Grid */}
        <div className="border rounded-lg overflow-hidden">
          {/* Category Header */}
          <div className="bg-primary-50 dark:bg-neutral-900 h-10 flex items-center px-4 gap-3">
            <SkeletonBox className="h-4 w-32" />
            <SkeletonBox className="h-4 w-16 rounded-full" />
          </div>

          {/* Permission Rows */}
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3 h-16 hover:bg-neutral-50 dark:hover:bg-neutral-900"
              >
                <SkeletonBox className="h-4 w-52" />
              </div>
            ))}
          </div>
        </div>

        {/* Pagination */}
        <div className="flex justify-end gap-2 mt-6">
          {[1, 2, 3].map((i) => (
            <SkeletonBox key={i} className="h-8 w-8 rounded-md" />
          ))}
        </div>
      </div>

      {/* Detailed Information */}
      <div className="mt-4 bg-white dark:bg-black p-4 rounded-lg shadow-sm">
        <SkeletonBox className="h-5 w-40 mb-4" />
        {[1, 2].map((i) => (
          <div
            key={i}
            className="flex items-start gap-3 py-4 border-b last:border-0"
          >
            <SkeletonBox className="h-8 w-8 rounded-full" />
            <div className="flex flex-col gap-2">
              <SkeletonBox className="h-4 w-32" />
              <SkeletonBox className="h-5 w-48" />
            </div>
          </div>
        ))}
      </div>
    </MainContentWrapper>
  );
};

export default PermissionCategoryDetailSkeleton;
