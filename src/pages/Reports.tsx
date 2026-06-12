import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileSearch,
  Loader2,
  AlertCircle,
  ArrowLeft,
  UserX,
  AtSign,
  MessageSquareText,
  CalendarClock,
  ShieldAlert,
} from "lucide-react";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { API_URL } from "@/lib/config";

interface FraudReport {
  id: number;
  impostorDetails: string;
  contactInfo: string;
  comments: string;
  createdAt: string;
}

type Status = "loading" | "success" | "error";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("es-CR", {
    dateStyle: "long",
    timeStyle: "short",
  });

const Reports = () => {
  const [reports, setReports] = useState<FraudReport[]>([]);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch(`${API_URL}/api/fraud`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data: FraudReport[] = await response.json();
        // Más recientes primero
        data.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setReports(data);
        setStatus("success");
      } catch {
        setStatus("error");
      }
    };

    fetchReports();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main id="main-content" className="flex-1 mt-20 py-16">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al inicio
            </Link>

            <div className="flex items-center gap-3 mb-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100">
                <FileSearch className="w-6 h-6 text-primary-600" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                Reportes registrados
              </h1>
            </div>
            <p className="text-gray-600 mb-10 leading-relaxed">
              Intentos de fraude reportados por la comunidad a través de la
              plataforma de LabCIBE-UNA.
            </p>

            {status === "loading" && (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4" />
                Cargando reportes…
              </div>
            )}

            {status === "error" && (
              <div className="flex items-start gap-3 rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>
                  No se pudieron cargar los reportes. Verifique que el servidor
                  esté en línea e intente de nuevo.
                </span>
              </div>
            )}

            {status === "success" && reports.length === 0 && (
              <div className="card p-10 text-center text-gray-500">
                <ShieldAlert className="w-10 h-10 mx-auto mb-4 text-gray-300" />
                Aún no hay reportes registrados.{" "}
                <Link
                  to="/reportar-estafa"
                  className="text-primary-600 hover:underline font-medium"
                >
                  Sea el primero en reportar un fraude.
                </Link>
              </div>
            )}

            {status === "success" && reports.length > 0 && (
              <>
                <p className="text-sm text-gray-500 mb-4">
                  {reports.length}{" "}
                  {reports.length === 1
                    ? "reporte registrado"
                    : "reportes registrados"}
                </p>

                <ul className="space-y-4">
                  {reports.map((report) => (
                    <li key={report.id} className="card p-6 animate-fade-in">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-2 font-semibold text-gray-900">
                          <UserX className="w-5 h-5 text-danger-600 shrink-0" />
                          {report.impostorDetails}
                        </div>
                        <span className="badge badge-secondary shrink-0">
                          #{report.id}
                        </span>
                      </div>

                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <AtSign className="w-4 h-4 text-gray-400 shrink-0" />
                          <span className="font-medium text-gray-700">
                            Contacto:
                          </span>
                          {report.contactInfo}
                        </div>

                        {report.comments && (
                          <div className="flex items-start gap-2">
                            <MessageSquareText className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                            <p className="leading-relaxed">{report.comments}</p>
                          </div>
                        )}

                        <div className="flex items-center gap-2 text-xs text-gray-400 pt-2">
                          <CalendarClock className="w-4 h-4 shrink-0" />
                          {formatDate(report.createdAt)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Reports;
