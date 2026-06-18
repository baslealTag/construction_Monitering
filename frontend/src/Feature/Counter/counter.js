import { useSelector, useDispatch } from "react-redux";
// import { increment, decrement } from "./counterSlice";

const counter = () => {
  const count = useSelector((state) => state.counter.value);
  const dispatch = useDispatch();
  return (
    <section>
      <p>{count}</p>
    </section>
  );
};

export default counter;
