
export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#090D12",
        color: "#EDF5F7",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1 style={{ fontSize: "52px", letterSpacing: "10px" }}>
        APEX
      </h1>

      <p style={{ color: "#38D9D0", letterSpacing: "3px" }}>
        PERSONAL FITNESS
      </p>

      <p style={{ color: "#8B9AA7", marginTop: "24px" }}>
        Dein nächstes Level beginnt hier.
      </p>
    </main>
  );
}
