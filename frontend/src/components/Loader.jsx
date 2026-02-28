// import React, { useEffect } from "react";

// const Loader = ({ onFinish }) => {
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       onFinish();
//     }, 5000); // 5 seconds

//     return () => clearTimeout(timer);
//   }, [onFinish]);

//   return (
//     <div
//       className="fixed top-0 left-0 w-full h-full bg-black flex items-center justify-center z-50"
//       style={{ minHeight: "100vh" }}
//     >
//       <img
//         src="https://c.tenor.com/rpKhK29EIy4AAAAC/windows-xp-loading.gif"
//         alt="Loading..."
//         className="w-30 h-30"
//       />
//     </div>
//   );
// };

// export default Loader;

import React, { useEffect, useState } from "react";

const Loader = ({ onFinish }) => {
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFade(true);
      setTimeout(onFinish, 500);
    }, 4500);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      className={`fixed top-0 left-0 w-full h-full bg-black flex items-center justify-center z-50 transition-opacity duration-500 ${
        fade ? "opacity-0" : "opacity-100"
      }`}
    >
      <img
        src="https://c.tenor.com/rpKhK29EIy4AAAAC/windows-xp-loading.gif"
        alt="Loading..."
        className="w-full h-full object-cover"
      />
    </div>
  );
};

export default Loader;