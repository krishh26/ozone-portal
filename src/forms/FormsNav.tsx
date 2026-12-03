import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/forms", label: "All Forms", end: true },
  { to: "/forms/new", label: "Create Form", end: false },
  { to: "/forms/responses", label: "Form Responses", end: false },
];

export function FormsNav() {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `rounded-full px-3 py-1.5 text-sm ${
              isActive ? "bg-amber-800 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"
            }`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </div>
  );
}
