
import { useState } from "react";

import { useAuth } from "../contexts/AuthContext.jsx";

import ModuleWorkspace from "./ModuleWorkspace.jsx";
import GoodsReceivedPage from "./GoodsReceivedPage.jsx";
import ProductRegistrationPage from "./ProductRegistrationPage.jsx";
import CentralSupplyDashboard from "./CentralSupplyDashboard.jsx";

const modules = [
  {
    icon: "📦",
    title: "Goods Received",
    subtitle: "Meeshaalee Simataman",
    description: "Record incoming goods and purchases."
  },
  {
    icon: "🏷️",
    title: "Product Registration",
    subtitle: "Galmeessa Meeshaalee",
    description: "Register products, units and selling prices."
  },
  {
    icon: "🛒",
    title: "Daily Sales",
    subtitle: "Gurgurtaa Guyyaa",
    description: "Record daily sales and goods used."
  },
  {
    icon: "💳",
    title: "Credit Given",
    subtitle: "Liqii Kenname",
    description: "Manage customer credit and debts."
  },
  {
    icon: "💰",
    title: "Credit Repayments",
    subtitle: "Kaffaltii Liqii",
    description: "Record customer debt repayments."
  },
  {
    icon: "💵",
    title: "Daily Cash & Budget",
    subtitle: "Maallaqa fi Baajata Guyyaa",
    description: "Manage daily cash and expenses."
  },
  {
    icon: "📊",
    title: "Daily Business Summary",
    subtitle: "Cuunfaa Hojii Guyyaa",
    description: "Review daily business performance."
  },
  {
    icon: "📈",
    title: "Reports & Analytics",
    subtitle: "Gabaasa fi Xiinxala",
    description: "Analyze business performance."
  },
  {
    icon: "📝",
    title: "Purchase Orders",
    subtitle: "Ajaja Bittaa",
    description: "Create and manage purchase orders."
  }
];

function Dashboard({ branch, organization }) {
  const { isOwner } = useAuth();

  const [selectedModule, setSelectedModule] = useState(null);

  if (selectedModule?.title === "Goods Received") {
    return (
      <GoodsReceivedPage
        organizationId={organization.id}
        branchId={branch.id}
        branchName={branch.branch_name}
        onBack={() => setSelectedModule(null)}
      />
    );
  }

  if (selectedModule?.title === "Product Registration") {
    return (
      <ProductRegistrationPage
        organizationId={organization.id}
        branchId={branch.id}
        branchName={branch.branch_name}
        onBack={() => setSelectedModule(null)}
      />
    );
  }

  if (selectedModule?.title === "Central Supply") {
    if (!isOwner) {
      return null;
    }

    return (
      <CentralSupplyDashboard
        onBack={() => setSelectedModule(null)}
      />
    );
  }

  if (selectedModule) {
    return (
      <ModuleWorkspace
        module={selectedModule}
        onBack={() => setSelectedModule(null)}
      />
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h2>Business Dashboard</h2>
          <p>Manage your daily business operations.</p>
        </div>

        <span className="branch-label">
          {branch?.branch_name || "Branch Workspace"}
        </span>
      </div>

      <div className="module-grid">
        {modules.map((module) => (
          <button
            type="button"
            className="module-card"
            key={module.title}
            onClick={() => setSelectedModule(module)}
          >
            <div className="module-icon">
              {module.icon}
            </div>

            <h3>{module.title}</h3>

            <span className="module-translation">
              {module.subtitle}
            </span>

            <p>{module.description}</p>

            <span className="module-action">
              Open workspace →
            </span>
          </button>
        ))}

        {isOwner && (
          <button
            type="button"
            className="module-card"
            onClick={() =>
              setSelectedModule({ title: "Central Supply" })
            }
          >
            <div className="module-icon">
              🏬
            </div>

            <h3>Central Supply</h3>

            <span className="module-translation">
              Kuusaa Giddugaleessaa
            </span>

            <p>
              Manage central purchasing and supply.
            </p>

            <span className="module-action">
              Open workspace →
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
