import { ChartNoAxesColumn, SquareLibrary } from "lucide-react";
import React from "react";
import { NavLink, Outlet } from "react-router-dom";

const Sidebar = () => {
  const navClassName = ({ isActive }) =>
    `flex items-center gap-2 rounded-md px-3 py-2 font-medium transition-colors ${
      isActive
        ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900"
        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-white"
    }`;

  return (
    <div className="flex">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[250px] border-r border-gray-300 bg-white p-5 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 sm:w-[300px] lg:block">
        <div className="space-y-2">
          <NavLink to="dashboard" className={navClassName}>
            <ChartNoAxesColumn size={22} />
            <h1>Dashboard</h1>
          </NavLink>
          <NavLink to="course" className={navClassName}>
            <SquareLibrary size={22} />
            <h1>Courses</h1>
          </NavLink>
        </div>
      </aside>
      <div className="flex-1 p-6 md:p-8 lg:p-10">
        <Outlet/>
      </div>
    </div>
  );
};

export default Sidebar;
