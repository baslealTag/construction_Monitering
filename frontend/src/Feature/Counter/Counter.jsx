import { useSelector, useDispatch } from "react-redux";
import { updateString } from "./counterSlice";

const Counter = () => {
  const currentString = useSelector((state) => state.counter.value);
  const dispatch = useDispatch();
  
  return (
    <section className="flex flex-col gap-4 text-center items-center">
      <p className="text-4xl font-bold text-slate-800 mb-4">{currentString}</p>
      
      <div className="flex gap-4">
        <button 
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded shadow transition-colors"
          onClick={() => dispatch(updateString("Geological"))}
        >
          Geological
        </button>
        <button 
          className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded shadow transition-colors"
          onClick={() => dispatch(updateString("Biological"))}
        >
          Biological
        </button>
      </div>
    </section>
  );
};

export default Counter;
