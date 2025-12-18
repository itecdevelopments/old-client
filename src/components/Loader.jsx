import React from "react";

const Loader = () => (
	<div className="flex justify-center items-center h-32">
		<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
		<span className="ml-4 text-blue-500 font-semibold">Loading...</span>
	</div>
);

export default Loader;
