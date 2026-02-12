import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "2rem", textAlign: "center", color: "red" }}>
          <h2>⚠️ Une erreur est survenue dans l’application.</h2>
          <p>Vérifie la console pour plus de détails.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
