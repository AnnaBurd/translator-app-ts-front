import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NewDocumentForm from "../../UserDashboard/Documents/NewDocumentForm";

export default function NewDocumentModal() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(true);

  return (
    <NewDocumentForm
      visible={visible}
      onClose={() => setVisible(false)}
      onExitComplete={() => navigate("/dashboard")}
    />
  );
}
