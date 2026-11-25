import { CalendarDays, MessageCircleMore, Plus, RotateCw, Users } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { TopBar } from "@/components/layout/top-bar";
import { InlineAlert, ErrorState } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, InfoTile, Overline, SectionHeader } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField, TextField } from "@/components/ui/field";
import { ListSkeleton } from "@/components/ui/skeleton";
import { TextareaField } from "@/components/ui/textarea-field";
import { CAREERS } from "@/lib/careers";
import { LoadingButtonDemo, ModeDemo, SplitCostDemo, ToggleChipsDemo } from "./demos";

export const metadata: Metadata = {
  title: "Componentes",
  robots: { index: false, follow: false },
};

// Galería para revisar los componentes base contra el prototipo.
// Visible en desarrollo; en producción solo con SHOW_UI_GALLERY=true.
export default function ComponentesPage() {
  if (process.env.NODE_ENV === "production" && process.env.SHOW_UI_GALLERY !== "true") notFound();

  return (
    <AppShell navCurrent="/inicio">
      <AppHeader title="Hola, Laura" subtitle="Ingeniería de Sistemas · 5° sem." userName="Laura Gómez" unreadCount={2}>
        <ModeDemo />
      </AppHeader>

      <div className="space-y-8 px-gutter py-6 lg:px-0">
        <p className="text-xs text-muted">
          Galería de componentes base de UniTutor (Fase 0). Los textos son de ejemplo y vienen del prototipo.
        </p>

        <div className="grid gap-8 lg:grid-cols-2">
          <Section title="Botones">
            <Button size="lg" block className="shadow-cta">
              <Plus aria-hidden />
              Pedir tutoría
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary">Ver</Button>
              <Button>Aceptar</Button>
            </div>
            <Button variant="success" block>
              Aceptar tutoría
            </Button>
            <Button variant="soft" block>
              Ver detalle
            </Button>
            <LoadingButtonDemo />
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="danger" size="sm">
                Cancelar solicitud
              </Button>
              <Button variant="ghost" size="sm">
                Omitir por ahora
              </Button>
              <Button variant="dark" size="sm">
                Guardar
              </Button>
              <Button size="sm" disabled>
                Desactivado
              </Button>
            </div>
            <div className="rounded-card bg-brand p-5 text-center">
              <Button variant="light" className="h-13 w-full max-w-56 text-lg">
                Comenzar
              </Button>
            </div>
          </Section>

          <Section title="Formulario (dentro de la app)">
            <SelectField name="career_id" label="Carrera" defaultValue="1">
              {CAREERS.map((career) => (
                <option key={career.id} value={career.id}>
                  {career.name}
                </option>
              ))}
            </SelectField>
            <TextField name="subject_text" label="Asignatura" placeholder="Ej.: Bases de Datos I" defaultValue="Bases de Datos I" />
            <TextField
              name="topic_demo_error"
              label="Tema específico"
              defaultValue="M"
              error="Escribe al menos 3 caracteres."
            />
            <TextareaField
              name="description"
              label="Descripción corta"
              maxLength={200}
              defaultValue="No entiendo cómo pasar las relaciones muchos a muchos al modelo relacional."
            />
            <InlineAlert>
              La tarifa la fija cada tutor. <strong>Verás el valor antes de confirmar.</strong>
            </InlineAlert>
          </Section>

          <Section title="Formulario (pantallas de acceso)">
            <div className="space-y-4 rounded-card bg-brand p-5 text-white">
              <TextField tone="auth" name="email" type="email" label="Correo electrónico" autoComplete="email" />
              <TextField tone="auth" name="password" type="password" label="Contraseña" autoComplete="current-password" />
            </div>
            <div className="space-y-4 rounded-card bg-canvas p-5 text-ink">
              <TextField tone="auth" name="full_name" label="Nombre completo" autoComplete="name" />
              <SelectField tone="auth" name="semester" label="Semestre actual" defaultValue="" placeholder="Selecciona tu semestre">
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{`${i + 1}° semestre`}</option>
                ))}
              </SelectField>
            </div>
          </Section>

          <Section title="Insignias, chips y avatares">
            <div className="flex flex-wrap gap-2">
              <Badge tone="warning" dot>
                Buscando tutor
              </Badge>
              <Badge tone="success" dot>
                Confirmada
              </Badge>
              <Badge tone="brand">Grupal</Badge>
              <Badge tone="brand">Organizadora</Badge>
              <Badge tone="success">Aceptó</Badge>
              <Badge tone="warning">Pendiente</Badge>
              <Badge>Solicitante</Badge>
              <Badge tone="danger">Cancelada</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              <Chip href="#">Cálculo Diferencial</Chip>
              <Chip href="#">Bases de Datos I</Chip>
              <Chip href="#">Álgebra Lineal</Chip>
              <Chip href="#">Física Mecánica</Chip>
            </div>
            <ToggleChipsDemo />
            <div className="flex items-center gap-3">
              <Avatar name="Laura Gómez" size="sm" />
              <Avatar name="Carlos Mendoza" />
              <Avatar name="Andrés Martínez" size="lg" tone="solid" />
              <Avatar name="Andrés Martínez" size="xl" tone="solid" shape="rounded" />
            </div>
            <SplitCostDemo />
          </Section>

          <Section title="Tarjetas">
            <Card as="article">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-2xs font-medium text-brand">Bases de Datos I</p>
                  <h3 className="mt-0.5 text-sm font-bold text-ink">Modelo relacional</h3>
                </div>
                <Badge tone="warning" dot>
                  Buscando tutor
                </Badge>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3 text-2xs">
                <span className="flex items-center gap-1.5 text-muted">
                  <CalendarDays aria-hidden className="size-3.5" />
                  Jueves 26 · 3:00 p. m.
                </span>
                <span className="font-semibold text-ink">1 h · 4 personas</span>
              </div>
            </Card>
            <Card as="article">
              <div className="flex items-center gap-3">
                <Avatar name="Carlos Mendoza" />
                <div className="min-w-0">
                  <p className="text-2xs text-muted">Tutor · 12 tutorías completadas</p>
                  <h3 className="text-sm font-bold text-ink">Carlos Mendoza</h3>
                  <p className="text-2xs text-brand">Cálculo Diferencial</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <InfoTile label="Fecha y hora" value="Vie 27 · 10:00 a. m." />
                <InfoTile label="Lugar" value="Biblioteca Piso 2" />
              </div>
            </Card>
            <Card>
              <div className="flex items-center justify-between">
                <Overline>Resumen de solicitud</Overline>
                <Badge tone="brand">Grupal</Badge>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-field bg-brand-soft px-3 py-2.5">
                <div>
                  <p className="text-2xs text-muted">Tarifa del tutor</p>
                  <p className="text-lg font-bold text-brand">
                    $20.000<span className="text-xs font-medium">/h</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xs text-muted">Dividido entre 4</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 rounded-field border border-line bg-surface px-2 py-1 text-xs font-bold text-ink">
                    <Users aria-hidden className="size-3.5" /> $5.000 c/u
                  </p>
                </div>
              </div>
            </Card>
          </Section>

          <Section title="Barras superiores">
            <div className="overflow-hidden rounded-card">
              <TopBar title="Nueva solicitud" backHref="#" />
            </div>
            <div className="overflow-hidden rounded-card">
              <TopBar title="Estado de solicitud" backHref="#" backIcon="close" align="center" />
            </div>
            <div className="overflow-hidden rounded-card">
              <TopBar
                title="Resumen de sesión"
                backHref="#"
                trailing={<span className="rounded-full bg-success-tint px-2 py-0.5 text-2xs font-bold text-success-strong">CONFIRMADA</span>}
              />
            </div>
          </Section>

          <Section title="Estados: vacío, carga y error">
            <Card className="p-0">
              <EmptyState
                icon={<MessageCircleMore />}
                title="Aún no tienes solicitudes."
                description="¡Pide tu primera tutoría! Conecta en minutos con estudiantes destacados de tu universidad."
                action={
                  <Button size="lg" block>
                    <Plus aria-hidden />
                    Pedir tutoría
                  </Button>
                }
              />
            </Card>
            <ListSkeleton count={2} label="Cargando solicitudes…" />
            <Card className="p-0">
              <ErrorState
                action={
                  <Button variant="secondary" block>
                    <RotateCw aria-hidden />
                    Reintentar
                  </Button>
                }
              />
            </Card>
            <InlineAlert tone="error" title="No pudimos publicar tu solicitud">
              Revisa los campos marcados e inténtalo de nuevo.
            </InlineAlert>
          </Section>
        </div>
      </div>
    </AppShell>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = `seccion-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="space-y-3">
      <SectionHeader id={id} title={title} />
      {children}
    </section>
  );
}
