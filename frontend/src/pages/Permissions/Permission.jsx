import axios from "axios";
import { useEffect, useState } from "react";

const Permission = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [permissions, setPermissions] = useState([]);

  const getPermissions = async () => {
    try {
      const token = sessionStorage.getItem("token");
      setLoading(true);
      setError(false);

      await axios
        .get(`${import.meta.env.VITE_FRONTENDHOST}/perm_api/all`, {
          headers: {
            GET_GALLPERM_API: import.meta.env.VITE_GET_GALLPERM_API,
            Authorization: `Bearer ${token}`,
          },
        })
        .then((res) => {
          // setPermissions(res?.data);
          setPermissions(
            Array.isArray(res.data) ? res.data : res.data.permissions || [],
          );
        })
        .catch((error) => {
          console.log({ error });
        });
    } catch {
      console.log("error");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getPermissions();
  }, []);

  console.log({ permissions });

  return (
    <div className="min-h-screen flex flex-col bg-gray-400 border border-slate-500 rounded-md ">
      Permission
    </div>
  );
};

export default Permission;
