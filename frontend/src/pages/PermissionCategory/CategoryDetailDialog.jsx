import { ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/button";

export default function PermissionDetailDialog({
  open = true,
  setOpen,
  items,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/1 backdrop-blur-[2px] z-50">
      <div className="w-[clamp(200px,80%,450px)] absolute right-3 min-h-[95vh] bg-white rounded-[10px] shadow-[0px_0px_60px_0px_#0A74B933] overflow-hidden flex flex-col gap-[clamp(10px,2vw,14px)] border border-neutral-200">
        <div className="flex items-center rounded-t-[10px] p-[clamp(8px,2vw,14px)] bg-neutral-100">
          <h2 className="font-bold custom-text-20 txt-primary-700">
            በመደብ ያሉ ፈቃዶች ይመልከቱ
          </h2>
        </div>
        <div className="flex gap-[clamp(6px,2vw,14px)] flex-1 overflow-y-auto px-[clamp(20px,2vw,40px)] py-[clamp(6px,2vw,10px)]">
          <div className="w-full h-full  p-[clamp(6px,2vw,14px)] flex-1  border border-dashed  border-primary-brandBlue [stroke-dasharray:2_2] rounded-[10px] flex flex-col gap-[clamp(10px,2vw,14px)]">
            {/* <h2 className="font-normal custom-text-14 text-primary-darkest">
              የከተማ ፍቃዶች
            </h2> */}
            {items.map((item, i) => (
              <div
                key={i}
                className="px-[clamp(8px,2vw,12px)] py-[clamp(6px,2vw,10px)] rounded-[6px] border border-[#E5E5E5] bg-neutral-50 cursor-pointer text-primary-darkest custom-text-14"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="px-5 py-3 flex justify-end">
          <Button
            onClick={() => setOpen(false)}
            className="group inline-flex border border-[#0A74B9] hover:bg-base-lightBlue cursor-pointer h-[clamp(25px,2vw,40px)] items-center justify-center rounded bg-white txt-primary-700 transition-colors"
          >
            <ArrowLeft className="custom-icon-20 hover:text-neutral-50" />
            <span className="hidden md:block custom-text-14">ተመለስ</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
