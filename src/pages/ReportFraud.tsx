import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { API_URL } from "@/lib/config";

interface FraudForm {
  impostorDetails: string;
  contactInfo: string;
  comments: string;
}

const EMPTY_FORM: FraudForm = {
  impostorDetails: "",
  contactInfo: "",
  comments: "",
};

type Status = "idle" | "submitting" | "success" | "error";

const ReportFraud = () => {
  const [form, setForm] = useState<FraudForm>(EMPTY_FORM);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<FraudForm>>({});

  const setField = (field: keyof FraudForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const errors: Partial<FraudForm> = {};
    if (!form.impostorDetails.trim())
      errors.impostorDetails = "Indique quién decía ser el impostor.";
    if (!form.contactInfo.trim())
      errors.contactInfo = "Indique el número, correo o usuario de contacto.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch(`${API_URL}/api/fraud`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          impostorDetails: form.impostorDetails.trim(),
          contactInfo: form.contactInfo.trim(),
          comments: form.comments.trim(),
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const serverError =
          body?.error ??
          (body?.errors ? Object.values(body.errors).flat().join(" ") : null);
        throw new Error(
          serverError ?? "No se pudo enviar el reporte. Intente de nuevo."
        );
      }

      setStatus("success");
      setForm(EMPTY_FORM);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error && err.message !== "Failed to fetch"
          ? err.message
          : "No se pudo conectar con el servidor. Verifique su conexión e intente de nuevo."
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main id="main-content" className="flex-1 mt-20 py-16">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al inicio
            </Link>

            <div className="flex items-center gap-3 mb-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-danger-100">
                <ShieldAlert className="w-6 h-6 text-danger-600" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                Reportar un fraude
              </h1>
            </div>
            <p className="text-gray-600 mb-10 leading-relaxed">
              Su reporte alimenta las investigaciones del laboratorio y las
              alertas a la comunidad. No necesita identificarse.
            </p>

            {status === "success" ? (
              <div className="card p-8 text-center animate-fade-in">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success-100 mb-6">
                  <CheckCircle2 className="w-8 h-8 text-success-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                  ¡Reporte enviado!
                </h2>
                <p className="text-gray-600 mb-8 leading-relaxed">
                  Gracias por colaborar con la seguridad de la comunidad. El
                  equipo de LabCIBE-UNA revisará la información reportada.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    type="button"
                    className="btn btn-primary btn-md"
                    onClick={() => setStatus("idle")}
                  >
                    Enviar otro reporte
                  </button>
                  <Link to="/" className="btn btn-secondary btn-md">
                    Volver al inicio
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="card p-8" noValidate>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">
                  Detalles sobre el impostor
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  Comparta lo que sepa sobre quién decía ser el estafador.
                </p>

                <div className="space-y-6">
                  <div>
                    <label
                      htmlFor="impostorDetails"
                      className="block text-sm font-medium text-gray-900 mb-2"
                    >
                      Nombre de la persona, empresa o entidad que decía ser el
                      impostor <span className="text-danger-600">*</span>
                    </label>
                    <input
                      id="impostorDetails"
                      type="text"
                      className="input"
                      placeholder="Ej.: Banco Nacional, juan perez…"
                      maxLength={500}
                      value={form.impostorDetails}
                      onChange={(e) =>
                        setField("impostorDetails", e.target.value)
                      }
                      aria-invalid={!!fieldErrors.impostorDetails}
                    />
                    {fieldErrors.impostorDetails && (
                      <p className="mt-2 text-sm text-danger-600">
                        {fieldErrors.impostorDetails}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contactInfo"
                      className="block text-sm font-medium text-gray-900 mb-2"
                    >
                      Número, correo o usuario desde el que contactó{" "}
                      <span className="text-danger-600">*</span>
                    </label>
                    <input
                      id="contactInfo"
                      type="text"
                      className="input"
                      placeholder="Ej.: 8888-8888, estafa@correo.com, @usuario…"
                      maxLength={200}
                      value={form.contactInfo}
                      onChange={(e) => setField("contactInfo", e.target.value)}
                      aria-invalid={!!fieldErrors.contactInfo}
                    />
                    {fieldErrors.contactInfo && (
                      <p className="mt-2 text-sm text-danger-600">
                        {fieldErrors.contactInfo}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="comments"
                      className="block text-sm font-medium text-gray-900 mb-2"
                    >
                      Comentarios adicionales
                    </label>
                    <textarea
                      id="comments"
                      className="input min-h-32 resize-y"
                      placeholder="Describa cómo ocurrió el intento de fraude, qué le solicitaron, enlaces sospechosos, etc."
                      maxLength={1000}
                      value={form.comments}
                      onChange={(e) => setField("comments", e.target.value)}
                    />
                    <p className="mt-2 text-xs text-gray-400 text-right">
                      {form.comments.length}/1000
                    </p>
                  </div>
                </div>

                {status === "error" && (
                  <div className="mt-6 flex items-start gap-3 rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-full mt-8"
                  disabled={status === "submitting"}
                >
                  {status === "submitting" ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Enviando…
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      Enviar reporte
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ReportFraud;
