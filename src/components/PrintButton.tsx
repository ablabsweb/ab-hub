"use client";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn">
      Imprimir / salvar em PDF
    </button>
  );
}
