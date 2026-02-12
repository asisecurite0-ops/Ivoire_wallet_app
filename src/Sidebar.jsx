import React, { useState } from "react";

function Sidebar({ activeSection, setActiveSection }) {
  const [open, setOpen] = useState(false);

  const sections = [
    { id: "portfolio", label: "Portefeuille" },
    { id: "transactions", label: "Transactions" },
    { id: "settings", label: "Paramètres" },
  ];

  return (
    <>
      {/* Bouton hamburger visible uniquement sur mobile */}
      <button
        className="sm:hidden fixed top-4 left-4 z-50 p-2 bg-gray-800 text-white rounded-md"
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>

      {/* Sidebar desktop + mobile */}
      <div
        className={`fixed sm:static top-0 left-0 h-full sm:h-auto w-64 bg-gray-800 text-gray-100 p-6 transform transition-transform duration-300 z-40 ${
          open ? "translate-x-0" : "-translate-x-full sm:translate-x-0"
        }`}
      >
        <h2 className="text-2xl font-bold mb-8">Ivoire Wallet</h2>
        <nav className="flex flex-col gap-4">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => {
                setActiveSection(section.id);
                setOpen(false); // ferme le menu sur mobile
              }}
              className={`text-left px-4 py-2 rounded-lg transition-colors duration-200 ${
                activeSection === section.id
                  ? "bg-blue-600 text-white font-semibold"
                  : "hover:bg-gray-700"
              }`}
            >
              {section.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overlay semi-transparent sur mobile quand menu ouvert */}
      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 sm:hidden"
          onClick={() => setOpen(false)}
        ></div>
      )}
    </>
  );
}

export default Sidebar;
