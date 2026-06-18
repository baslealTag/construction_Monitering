const PermissionAndCategoryItems = ({ permissionCategory, handleClick }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-success-50 text-success-900";
      case "inactive":
        return "bg-Destructive-50 text-Destructive-900";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  return (
    <div className="w-full">
      <div
        className="grid gap-[clamp(8px,2vw,14px)]"
        style={{
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
        }}
      >
        {permissionCategory?.map((category, index) => (
          <div
            key={index}
            onClick={() => handleClick(category?._id)}
            className={`p-[clamp(8px,2vw,14px)] cursor-pointer border-l-4 border-l-success-500  bg-white rounded-[10px] shadow-sm hover:shadow-md transition-all duration-200 flex items-center`}
            // className={`p-[clamp(8px,2vw,14px)] cursor-pointer border-l-4 ${
            //   category?.status === "active"
            //     ? "border-l-success-500"
            //     : "border-l-Destructive-500"
            // } bg-white rounded-[10px] shadow-sm hover:shadow-md transition-all duration-200 flex items-center`}
          >
            <div className="flex items-center justify-between w-full gap-2">
              <h3 className="font-bold text-[clamp(12px,2vw,14px)] txt-primary-700 truncate">
                {category?.name}
              </h3>
              <p
                className={`font-[Century_Gothic] text-[clamp(10px,1.5vw,12px)] ${getStatusColor(
                  category?.status
                )} px-2 py-1 rounded-full whitespace-nowrap shrink-0`}
              >
                {category?.status}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PermissionAndCategoryItems;
