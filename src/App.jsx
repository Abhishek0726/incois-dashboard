import React from "react";
import AppLayout from "./layout/AppLayout";
import { useAPI } from "./hooks/useAPI";

export default function App() {
  const { records, loading, error, backendStatus, reload } = useAPI();

  return (
    <AppLayout
      records={records}
      loading={loading}
      error={error}
      backendStatus={backendStatus}
      onReload={reload}
    />
  );
}
