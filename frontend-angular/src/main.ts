import { CommonModule } from '@angular/common';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

type ServiceStatus = {
  name?: string;
  port: number;
  status: string;
};

type Horario = {
  id: string;
  sede: string;
  especialidad: string;
  capacidadNormal: number;
  capacidadEmergenciaGrave: number;
  cuposNormalesDisponibles: number;
  cuposEmergenciaDisponibles: number;
  pacientesNormales: number;
  pacientesEmergenciaGrave: number;
};

type CategoriaEspecialidad = {
  categoria: string;
  especialidades: string[];
};

type Cita = {
  id: number;
  paciente: string;
  documento: string;
  telefono: string;
  sede: string;
  sedeSolicitada?: string;
  especialidad: string;
  tipoAtencion: string;
  derivacion?: {
    desde: string;
    hacia: string;
    motivo: string;
  } | null;
  estado: string;
  creadaEn: string;
};

type Historial = {
  id: number;
  paciente: string;
  documento: string;
  correoPaciente?: string;
  diagnostico: string;
  tratamiento: string;
  notas: string;
  entregaMedicamento?: {
    medicamentoId: number;
    nombre: string;
    cantidad: number;
    stockRestante: number;
  } | null;
  creadoEn: string;
};

type ReportePaciente = {
  id: number;
  codigo: string;
  historialId: number;
  paciente: string;
  documento: string;
  correoPaciente: string;
  diagnostico: string;
  tratamiento: string;
  notas: string;
  entregaMedicamento?: {
    medicamentoId: number;
    nombre: string;
    cantidad: number;
    stockRestante: number;
  } | null;
  estado: string;
  emitidoEn: string;
};

type Medicamento = {
  id: number;
  nombre: string;
  categoria: string;
  stock: number;
  stockMinimo: number;
  sede: string;
  alerta: boolean;
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <aside class="sidebar" *ngIf="token">
      <div class="brand">
        <div class="brand-mark">SV</div>
        <div>
          <strong>Salud Vida</strong>
          <span>Red de atencion medica</span>
        </div>
      </div>

      <nav class="nav">
        <button [class.active]="view === 'panel'" (click)="setView('panel')">Panel</button>
        <button [class.active]="view === 'citas'" (click)="setView('citas')">Citas</button>
        <button [class.active]="view === 'historial'" (click)="setView('historial')">Historial</button>
        <button [class.active]="view === 'farmacia'" (click)="setView('farmacia')">Farmacia</button>
      </nav>
    </aside>

    <main class="shell" *ngIf="token; else loginScreen">
      <header class="topbar">
        <div>
          <h1>{{ title }}</h1>
          <p>{{ subtitle }}</p>
        </div>
        <div class="session">
          <span>{{ user || 'Sin sesion' }}</span>
          <button (click)="logout()">Cerrar sesion</button>
        </div>
      </header>

      <section *ngIf="view === 'panel'">
        <section class="hero">
          <div>
            <span class="eyebrow">Sistema Salud Vida</span>
            <h2>Gestion centralizada de citas, historiales e inventario medico</h2>
            <p>
              Plataforma web desarrollada en Angular, conectada a un API Gateway y microservicios
              para simular el flujo de atencion de una red hospitalaria.
            </p>
          </div>
          <div class="hero-card">
            <span>Estado general</span>
            <strong>{{ servicesOk }}</strong>
            <small>servicios operativos</small>
          </div>
        </section>

        <div class="stats">
          <article><span>Citas</span><strong>{{ citas.length }}</strong></article>
          <article><span>Historias</span><strong>{{ historiales.length }}</strong></article>
          <article><span>Medicamentos</span><strong>{{ medicamentos.length }}</strong></article>
          <article><span>Alertas stock</span><strong>{{ alertasStock }}</strong></article>
        </div>

        <section class="panel">
          <div class="panel-head">
            <div>
              <h2>Actividad reciente</h2>
              <p>Resumen administrativo del sistema Salud Vida.</p>
            </div>
            <button (click)="loadAll()">Actualizar</button>
          </div>
          <div class="summary-grid">
            <article>
              <strong>{{ citasConfirmadas }}</strong>
              <span>Citas confirmadas</span>
            </article>
            <article>
              <strong>{{ historiales.length }}</strong>
              <span>Registros clinicos</span>
            </article>
            <article>
              <strong>{{ alertasStock }}</strong>
              <span>Medicamentos con stock bajo</span>
            </article>
          </div>
        </section>
      </section>

      <section *ngIf="view === 'citas'" class="two-column">
        <section class="panel">
          <h2>Registrar cita</h2>
          <form class="form" (ngSubmit)="crearCita()">
            <label>Paciente <input name="paciente" [(ngModel)]="citaForm.paciente" required /></label>
            <label>Documento <input name="documento" [(ngModel)]="citaForm.documento" required /></label>
            <label>Telefono <input name="telefono" [(ngModel)]="citaForm.telefono" required /></label>
            <label>
              Sede
              <select name="sede" [(ngModel)]="citaForm.sede" required>
                <option *ngFor="let sede of sedes" [ngValue]="sede">{{ sede }}</option>
              </select>
            </label>
            <label>
              Especialidad
              <select name="especialidad" [(ngModel)]="citaForm.especialidad" required>
                <optgroup *ngFor="let grupo of categoriasEspecialidades" [label]="grupo.categoria">
                  <option *ngFor="let especialidad of grupo.especialidades" [ngValue]="especialidad">
                    {{ especialidad }}
                  </option>
                </optgroup>
              </select>
            </label>
            <label>
              Tipo de atencion
              <select name="tipoAtencion" [(ngModel)]="citaForm.tipoAtencion" required>
                <option value="normal">Normal - cupo maximo 30 pacientes</option>
                <option value="emergencia_grave">Emergencia grave - 10 cupos adicionales</option>
              </select>
            </label>
            <p class="capacity-note" *ngIf="selectedAvailability">
              Cupos normales disponibles: {{ selectedAvailability.cuposNormalesDisponibles }} ·
              Emergencias graves disponibles: {{ selectedAvailability.cuposEmergenciaDisponibles }}
            </p>
            <button type="submit">Confirmar cita</button>
          </form>
        </section>

        <section class="panel">
          <div class="panel-head">
            <div>
              <h2>Pacientes con cita</h2>
              <p>Selecciona pacientes para eliminarlos del listado de citas.</p>
            </div>
            <button class="danger-button" type="button" [disabled]="!selectedAppointments.length" (click)="eliminarCitasSeleccionadas()">
              Eliminar seleccionados
            </button>
          </div>

          <article class="item inventory-item" *ngFor="let cita of citas">
            <div class="item-header">
              <label class="select-row">
                <input
                  type="checkbox"
                  [checked]="isAppointmentSelected(cita.id)"
                  (change)="toggleAppointment(cita.id)"
                />
                <span>Seleccionar</span>
              </label>
              <div>
                <h3>{{ cita.paciente }}</h3>
                <p>{{ cita.documento }} · {{ cita.telefono }}</p>
                <p>{{ cita.sede }} · {{ cita.especialidad }}</p>
                <p>{{ cita.tipoAtencion === 'emergencia_grave' ? 'Emergencia grave' : 'Atencion normal' }}</p>
                <p *ngIf="cita.derivacion">
                  Derivado desde {{ cita.derivacion.desde }} hacia {{ cita.derivacion.hacia }}
                </p>
              </div>
              <div class="item-actions">
                <span class="badge" [class.ok]="cita.estado === 'confirmada'" [class.danger]="cita.estado !== 'confirmada'">
                  {{ cita.estado }}
                </span>
                <button class="danger-button small-button" type="button" (click)="eliminarCita(cita.id)">Eliminar</button>
              </div>
            </div>
            <button *ngIf="cita.estado === 'confirmada'" (click)="cancelarCita(cita.id)">Cancelar</button>
          </article>
        </section>
      </section>

      <section *ngIf="view === 'historial'" class="two-column">
        <section class="panel">
          <h2>Nuevo registro clinico</h2>
          <form class="form" (ngSubmit)="crearHistorial()">
            <label>Paciente <input name="paciente" [(ngModel)]="historialForm.paciente" required /></label>
            <label>Documento <input name="documento" [(ngModel)]="historialForm.documento" required /></label>
            <label>Correo del paciente <input name="correoPaciente" type="email" [(ngModel)]="historialForm.correoPaciente" /></label>
            <label>Diagnostico <input name="diagnostico" [(ngModel)]="historialForm.diagnostico" required /></label>
            <label>Tratamiento <input name="tratamiento" [(ngModel)]="historialForm.tratamiento" /></label>
            <label>
              Medicamento entregado
              <select name="medicamentoId" [(ngModel)]="historialForm.medicamentoId">
                <option [ngValue]="0">Sin medicamento</option>
                <option *ngFor="let medicamento of medicamentos" [ngValue]="medicamento.id">
                  {{ medicamento.nombre }} - Stock: {{ medicamento.stock }}
                </option>
              </select>
            </label>
            <label>
              Cantidad entregada
              <input name="cantidadEntregada" type="number" min="0" [(ngModel)]="historialForm.cantidadEntregada" />
            </label>
            <label>Notas <textarea name="notas" rows="4" [(ngModel)]="historialForm.notas"></textarea></label>
            <button type="submit">Guardar historial</button>
          </form>
        </section>

        <section class="panel">
          <h2>Historiales</h2>
          <article class="item" *ngFor="let historial of historiales">
            <h3>{{ historial.paciente }}</h3>
            <p>{{ historial.documento }} · {{ historial.creadoEn | date: 'medium' }}</p>
            <p><strong>Diagnostico:</strong> {{ historial.diagnostico }}</p>
            <p><strong>Tratamiento:</strong> {{ historial.tratamiento }}</p>
            <p *ngIf="historial.entregaMedicamento">
              <strong>Medicamento entregado:</strong>
              {{ historial.entregaMedicamento.nombre }} - Cantidad: {{ historial.entregaMedicamento.cantidad }}
            </p>
            <p>{{ historial.notas }}</p>
            <button type="button" (click)="generarReporte(historial)">Generar comprobante</button>
          </article>

          <div class="panel-head reports-head">
            <div>
              <h2>Documentacion para recojo</h2>
              <p>Comprobantes descargables o listos para enviar por correo.</p>
            </div>
            <button class="danger-button" type="button" [disabled]="!selectedReports.length" (click)="eliminarReportesSeleccionados()">
              Eliminar seleccionados
            </button>
          </div>

          <article class="item inventory-item" *ngFor="let reporte of reportes">
            <div class="item-header">
              <label class="select-row">
                <input
                  type="checkbox"
                  [checked]="isReportSelected(reporte.id)"
                  (change)="toggleReport(reporte.id)"
                />
                <span>Seleccionar</span>
              </label>
              <div>
                <h3>{{ reporte.codigo }} - {{ reporte.paciente }}</h3>
                <p>{{ reporte.documento }} - {{ reporte.emitidoEn | date: 'medium' }}</p>
                <p><strong>Diagnostico:</strong> {{ reporte.diagnostico }}</p>
                <p *ngIf="reporte.entregaMedicamento">
                  <strong>Medicamento:</strong> {{ reporte.entregaMedicamento.nombre }} -
                  Cantidad: {{ reporte.entregaMedicamento.cantidad }}
                </p>
              </div>
              <div class="item-actions">
                <button class="small-button" type="button" (click)="descargarReporte(reporte)">Descargar</button>
                <button class="small-button" type="button" (click)="enviarReporteCorreo(reporte)">Enviar correo</button>
                <button class="danger-button small-button" type="button" (click)="eliminarReporte(reporte.id)">Eliminar</button>
              </div>
            </div>
          </article>
        </section>
      </section>

      <section *ngIf="view === 'farmacia'" class="two-column">
        <section class="panel">
          <h2>Añadir medicamento</h2>
          <form class="form" (ngSubmit)="crearMedicamento()">
            <label>Nombre <input name="nombre" [(ngModel)]="medicamentoForm.nombre" required /></label>
            <label>Categoria <input name="categoria" [(ngModel)]="medicamentoForm.categoria" /></label>
            <label>Stock <input name="stock" type="number" [(ngModel)]="medicamentoForm.stock" /></label>
            <label>Stock minimo <input name="stockMinimo" type="number" [(ngModel)]="medicamentoForm.stockMinimo" /></label>
            <label>Sede <input name="sede" [(ngModel)]="medicamentoForm.sede" required /></label>
            <button type="submit">Añadir medicamento</button>
          </form>
        </section>

        <section class="panel">
          <div class="panel-head">
            <div>
              <h2>Inventario</h2>
              <p>Selecciona productos para eliminarlos del inventario.</p>
            </div>
            <button class="danger-button" type="button" [disabled]="!selectedMedicines.length" (click)="eliminarSeleccionados()">
              Eliminar seleccionados
            </button>
          </div>

          <article class="item inventory-item" *ngFor="let medicamento of medicamentos">
            <div class="item-header">
              <label class="select-row">
                <input
                  type="checkbox"
                  [checked]="isMedicineSelected(medicamento.id)"
                  (change)="toggleMedicine(medicamento.id)"
                />
                <span>Seleccionar</span>
              </label>
              <div>
                <h3>{{ medicamento.nombre }}</h3>
                <p>{{ medicamento.categoria }} · {{ medicamento.sede }}</p>
                <p>Stock: {{ medicamento.stock }} · Minimo: {{ medicamento.stockMinimo }}</p>
              </div>
              <div class="item-actions">
                <span class="badge" [class.warn]="medicamento.alerta" [class.ok]="!medicamento.alerta">
                  {{ medicamento.alerta ? 'Stock bajo' : 'Stock ok' }}
                </span>
                <button class="danger-button small-button" type="button" (click)="eliminarMedicamento(medicamento.id)">
                  Eliminar
                </button>
              </div>
            </div>
          </article>
        </section>
      </section>

      <div class="toast" *ngIf="message">{{ message }}</div>
    </main>

    <ng-template #loginScreen>
      <main class="login-page">
        <section class="login-shell">
          <div class="login-intro">
            <span class="eyebrow">Salud Vida</span>
            <h2>Plataforma integral de gestion medica</h2>
            <p>
              Acceso privado para administrar citas, historiales clinicos e inventario de farmacia
              desde un unico sistema institucional.
            </p>
          </div>

          <form class="login-card form" (ngSubmit)="login()">
            <div class="login-brand">
              <div class="brand-mark">SV</div>
              <div>
                <h1>Iniciar sesion</h1>
                <p>Ingrese sus credenciales de acceso</p>
              </div>
            </div>

            <label>
              Usuario
              <input name="username" [(ngModel)]="loginForm.username" autocomplete="username" required />
            </label>
            <label>
              Contrasena
              <input
                name="password"
                type="password"
                [(ngModel)]="loginForm.password"
                autocomplete="current-password"
                required
              />
            </label>
            <button type="submit">Ingresar al sistema</button>
          </form>
        </section>
      </main>
    </ng-template>
    <div class="toast" *ngIf="message">{{ message }}</div>
  `
})
export class AppComponent implements OnInit {
  private readonly http = inject(HttpClient);

  view = 'panel';
  token = localStorage.getItem('saludVidaAngularToken') || '';
  user = localStorage.getItem('saludVidaAngularUser') || '';
  message = '';
  services: ServiceStatus[] = [];
  horarios: Horario[] = [];
  sedes: string[] = ["H.I. Los Olivos", "H. San Miguel", "H.I. Comas"];
  especialidades: string[] = [
    "Medicina general",
    "Medicina interna",
    "Medicina familiar",
    "Ginecologia y obstetricia",
    "Pediatria",
    "Traumatologia",
    "Cardiologia",
    "Neurologia",
    "Dermatologia",
    "Oftalmologia",
    "Otorrinolaringologia",
    "Gastroenterologia",
    "Endocrinologia",
    "Neumologia",
    "Urologia",
    "Nefrologia",
    "Psiquiatria",
    "Psicologia",
    "Odontologia",
    "Nutricion",
    "Laboratorio clinico",
    "Radiologia",
    "Ecografia",
    "Emergencia"
  ];
  categoriasEspecialidades: CategoriaEspecialidad[] = [
    {
      categoria: "Atencion primaria",
      especialidades: ["Medicina general", "Medicina interna", "Medicina familiar", "Pediatria", "Ginecologia y obstetricia"]
    },
    {
      categoria: "Especialidades medicas",
      especialidades: [
        "Cardiologia",
        "Neurologia",
        "Dermatologia",
        "Gastroenterologia",
        "Endocrinologia",
        "Neumologia",
        "Nefrologia",
        "Urologia",
        "Psiquiatria"
      ]
    },
    {
      categoria: "Especialidades quirurgicas y apoyo",
      especialidades: ["Traumatologia", "Oftalmologia", "Otorrinolaringologia", "Odontologia", "Nutricion", "Psicologia"]
    },
    {
      categoria: "Diagnostico y emergencia",
      especialidades: ["Laboratorio clinico", "Radiologia", "Ecografia", "Emergencia"]
    }
  ];
  citas: Cita[] = [];
  selectedAppointments: number[] = [];
  historiales: Historial[] = [];
  reportes: ReportePaciente[] = [];
  selectedReports: number[] = [];
  medicamentos: Medicamento[] = [];
  selectedMedicines: number[] = [];

  loginForm = { username: '', password: '' };
  citaForm = {
    paciente: '',
    documento: '',
    telefono: '',
    sede: 'H.I. Los Olivos',
    especialidad: 'Medicina general',
    tipoAtencion: 'normal'
  };
  historialForm = {
    paciente: '',
    documento: '',
    correoPaciente: '',
    diagnostico: '',
    tratamiento: '',
    medicamentoId: 0,
    cantidadEntregada: 0,
    notas: ''
  };
  medicamentoForm = { nombre: '', categoria: '', stock: 10, stockMinimo: 5, sede: '' };

  get title(): string {
    return this.titles[this.view][0];
  }

  get subtitle(): string {
    return this.titles[this.view][1];
  }

  get selectedAvailability(): Horario | undefined {
    return this.horarios.find((horario) => {
      return horario.sede === this.citaForm.sede && horario.especialidad === this.citaForm.especialidad;
    });
  }

  get alertasStock(): number {
    return this.medicamentos.filter((medicamento) => medicamento.alerta).length;
  }

  get citasConfirmadas(): number {
    return this.citas.filter((cita) => cita.estado === 'confirmada').length;
  }

  get servicesOk(): number {
    return this.services.filter((service) => service.status === 'ok').length;
  }

  private readonly titles: Record<string, [string, string]> = {
    panel: ['Panel', 'Resumen operativo de la plataforma.'],
    citas: ['Citas', 'Reserva, consulta y cancela citas medicas.'],
    historial: ['Historial', 'Registra y consulta informacion clinica basica.'],
    farmacia: ['Farmacia', 'Administra inventario y alertas de stock.']
  };

  ngOnInit(): void {
    if (this.token) {
      this.loadAll();
    }
  }

  setView(view: string): void {
    this.view = view;
  }

  login(): void {
    this.http.post<any>('/api/v1/auth/login', this.loginForm).subscribe({
      next: (response) => {
        this.token = response.token;
        this.user = response.user.name;
        localStorage.setItem('saludVidaAngularToken', this.token);
        localStorage.setItem('saludVidaAngularUser', this.user);
        this.loginForm = { username: '', password: '' };
        this.showMessage('Sesion iniciada');
        this.loadAll();
      },
      error: () => this.showMessage('Usuario o contrasena incorrectos')
    });
  }

  logout(): void {
    this.token = '';
    this.user = '';
    localStorage.removeItem('saludVidaAngularToken');
    localStorage.removeItem('saludVidaAngularUser');
    this.showMessage('Sesion cerrada');
  }

  loadAll(): void {
    this.http.get<any>('/api/v1/status').subscribe((response) => {
      this.services = [response.gateway, ...response.services];
    });
    this.http.get<any>('/api/v1/citas/disponibilidad').subscribe((response) => {
      this.horarios = response.data;
      this.sedes = response.sedes?.length ? response.sedes : this.sedes;
      this.especialidades = response.especialidades?.length ? response.especialidades : this.especialidades;
      this.categoriasEspecialidades = response.categoriasEspecialidades?.length
        ? response.categoriasEspecialidades
        : this.categoriasEspecialidades;
      if (!this.citaForm.sede && this.sedes.length) this.citaForm.sede = this.sedes[0];
      if (!this.citaForm.especialidad && this.especialidades.length) this.citaForm.especialidad = this.especialidades[0];
    });
    this.http.get<any>('/api/v1/citas').subscribe((response) => (this.citas = response.data));
    this.http.get<any>('/api/v1/historial').subscribe((response) => (this.historiales = response.data));
    this.http.get<any>('/api/v1/historial/reportes').subscribe((response) => (this.reportes = response.data));
    this.http.get<any>('/api/v1/farmacia/stock').subscribe((response) => (this.medicamentos = response.data));
  }

  crearCita(): void {
    this.http.post('/api/v1/citas', this.citaForm).subscribe({
      next: () => {
        this.citaForm = {
          paciente: '',
          documento: '',
          telefono: '',
          sede: this.sedes[0] || '',
          especialidad: this.especialidades[0] || '',
          tipoAtencion: 'normal'
        };
        this.showMessage('Cita registrada');
        this.loadAll();
      },
      error: (error) => this.showMessage(error.error?.error || 'No se pudo registrar la cita')
    });
  }

  cancelarCita(id: number): void {
    this.http.put(`/api/v1/citas/${id}/cancelar`, {}).subscribe({
      next: () => {
        this.showMessage('Cita cancelada');
        this.loadAll();
      },
      error: () => this.showMessage('No se pudo cancelar la cita')
    });
  }

  isAppointmentSelected(id: number): boolean {
    return this.selectedAppointments.includes(id);
  }

  toggleAppointment(id: number): void {
    if (this.isAppointmentSelected(id)) {
      this.selectedAppointments = this.selectedAppointments.filter((item) => item !== id);
      return;
    }

    this.selectedAppointments = [...this.selectedAppointments, id];
  }

  eliminarCita(id: number): void {
    this.http.delete(`/api/v1/citas/${id}`).subscribe({
      next: () => {
        this.selectedAppointments = this.selectedAppointments.filter((item) => item !== id);
        this.showMessage('Paciente eliminado del listado de citas');
        this.loadAll();
      },
      error: () => this.showMessage('No se pudo eliminar la cita')
    });
  }

  eliminarCitasSeleccionadas(): void {
    if (!this.selectedAppointments.length) {
      this.showMessage('Selecciona al menos un paciente');
      return;
    }

    this.http
      .request('delete', '/api/v1/citas', {
        body: { ids: this.selectedAppointments }
      })
      .subscribe({
        next: () => {
          this.selectedAppointments = [];
          this.showMessage('Pacientes eliminados del listado de citas');
          this.loadAll();
        },
        error: () => this.showMessage('No se pudieron eliminar las citas')
      });
  }

  crearHistorial(): void {
    this.http.post('/api/v1/historial', this.historialForm).subscribe({
      next: () => {
        this.historialForm = {
          paciente: '',
          documento: '',
          correoPaciente: '',
          diagnostico: '',
          tratamiento: '',
          medicamentoId: 0,
          cantidadEntregada: 0,
          notas: ''
        };
        this.showMessage('Historial guardado');
        this.loadAll();
      },
      error: (error) => this.showMessage(error.error?.error || 'No se pudo guardar el historial')
    });
  }

  generarReporte(historial: Historial): void {
    this.http
      .post<any>(`/api/v1/historial/${historial.id}/reporte`, {
        correoPaciente: historial.correoPaciente || ''
      })
      .subscribe({
        next: () => {
          this.showMessage('Comprobante generado');
          this.loadAll();
        },
        error: (error) => this.showMessage(error.error?.error || 'No se pudo generar el comprobante')
      });
  }

  isReportSelected(id: number): boolean {
    return this.selectedReports.includes(id);
  }

  toggleReport(id: number): void {
    if (this.isReportSelected(id)) {
      this.selectedReports = this.selectedReports.filter((item) => item !== id);
      return;
    }

    this.selectedReports = [...this.selectedReports, id];
  }

  descargarReporte(reporte: ReportePaciente): void {
    const html = this.buildReporteHtml(reporte);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reporte.codigo}-${reporte.documento}.html`;
    link.click();
    URL.revokeObjectURL(url);
  }

  enviarReporteCorreo(reporte: ReportePaciente): void {
    if (!reporte.correoPaciente) {
      this.showMessage('El paciente no tiene correo registrado');
      return;
    }

    const medicamento = reporte.entregaMedicamento
      ? `${reporte.entregaMedicamento.nombre} - Cantidad: ${reporte.entregaMedicamento.cantidad}`
      : 'Sin medicamento registrado';
    const subject = encodeURIComponent(`Comprobante Salud Vida ${reporte.codigo}`);
    const body = encodeURIComponent(
      `Paciente: ${reporte.paciente}\nDocumento: ${reporte.documento}\nDiagnostico: ${reporte.diagnostico}\nTratamiento: ${reporte.tratamiento}\nMedicamento: ${medicamento}\nCodigo: ${reporte.codigo}`
    );
    window.location.href = `mailto:${reporte.correoPaciente}?subject=${subject}&body=${body}`;
  }

  eliminarReporte(id: number): void {
    this.http.post(`/api/v1/historial/reportes/${id}/eliminar`, {}).subscribe({
      next: () => {
        this.selectedReports = this.selectedReports.filter((item) => item !== id);
        this.showMessage('Comprobante eliminado');
        this.loadAll();
      },
      error: (error) => this.showMessage(error.error?.error || 'No se pudo eliminar el comprobante')
    });
  }

  eliminarReportesSeleccionados(): void {
    if (!this.selectedReports.length) {
      this.showMessage('Selecciona al menos un comprobante');
      return;
    }

    this.http.post('/api/v1/historial/reportes/eliminar-seleccionados', { ids: this.selectedReports }).subscribe({
      next: () => {
        this.selectedReports = [];
        this.showMessage('Comprobantes eliminados');
        this.loadAll();
      },
      error: (error) => this.showMessage(error.error?.error || 'No se pudieron eliminar los comprobantes')
    });
  }

  private buildReporteHtml(reporte: ReportePaciente): string {
    const medicamento = reporte.entregaMedicamento
      ? `${reporte.entregaMedicamento.nombre} - Cantidad: ${reporte.entregaMedicamento.cantidad}`
      : 'Sin medicamento entregado';

    return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>${reporte.codigo}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #102033; margin: 40px; }
    header { border-bottom: 3px solid #0f766e; margin-bottom: 24px; padding-bottom: 16px; }
    h1 { margin: 0 0 6px; }
    .code { color: #0f766e; font-weight: 700; }
    section { border: 1px solid #d8e1ea; border-radius: 8px; margin-bottom: 14px; padding: 16px; }
    strong { display: inline-block; min-width: 160px; }
    footer { color: #64748b; font-size: 12px; margin-top: 28px; }
  </style>
</head>
<body>
  <header>
    <h1>Salud Vida</h1>
    <div>Comprobante para recojo de medicamentos</div>
    <div class="code">${reporte.codigo}</div>
  </header>
  <section>
    <h2>Datos del paciente</h2>
    <p><strong>Paciente:</strong> ${reporte.paciente}</p>
    <p><strong>Documento:</strong> ${reporte.documento}</p>
    <p><strong>Correo:</strong> ${reporte.correoPaciente || 'No registrado'}</p>
    <p><strong>Fecha de emision:</strong> ${new Date(reporte.emitidoEn).toLocaleString('es-PE')}</p>
  </section>
  <section>
    <h2>Datos clinicos</h2>
    <p><strong>Diagnostico:</strong> ${reporte.diagnostico}</p>
    <p><strong>Tratamiento:</strong> ${reporte.tratamiento}</p>
    <p><strong>Indicaciones:</strong> ${reporte.notas}</p>
  </section>
  <section>
    <h2>Medicamento autorizado</h2>
    <p><strong>Medicamento:</strong> ${medicamento}</p>
    <p><strong>Estado:</strong> Pendiente de recojo en farmacia</p>
  </section>
  <footer>Documento emitido por Salud Vida para validacion interna de entrega de medicamentos.</footer>
</body>
</html>`;
  }

  crearMedicamento(): void {
    this.http.post('/api/v1/farmacia/stock', this.medicamentoForm).subscribe({
      next: () => {
        this.medicamentoForm = { nombre: '', categoria: '', stock: 10, stockMinimo: 5, sede: '' };
        this.showMessage('Medicamento agregado');
        this.loadAll();
      },
      error: () => this.showMessage('No se pudo agregar el medicamento')
    });
  }

  isMedicineSelected(id: number): boolean {
    return this.selectedMedicines.includes(id);
  }

  toggleMedicine(id: number): void {
    if (this.isMedicineSelected(id)) {
      this.selectedMedicines = this.selectedMedicines.filter((item) => item !== id);
      return;
    }

    this.selectedMedicines = [...this.selectedMedicines, id];
  }

  eliminarMedicamento(id: number): void {
    this.http.post(`/api/v1/farmacia/stock/${id}/eliminar`, {}).subscribe({
      next: () => {
        this.selectedMedicines = this.selectedMedicines.filter((item) => item !== id);
        this.showMessage('Medicamento eliminado');
        this.loadAll();
      },
      error: (error) => this.showMessage(error.error?.error || 'No se pudo eliminar el medicamento')
    });
  }

  eliminarSeleccionados(): void {
    if (!this.selectedMedicines.length) {
      this.showMessage('Selecciona al menos un medicamento');
      return;
    }

    this.http
      .post('/api/v1/farmacia/stock/eliminar-seleccionados', { ids: this.selectedMedicines })
      .subscribe({
        next: () => {
          this.selectedMedicines = [];
          this.showMessage('Medicamentos eliminados');
          this.loadAll();
        },
        error: (error) => this.showMessage(error.error?.error || 'No se pudieron eliminar los medicamentos')
      });
  }

  private showMessage(message: string): void {
    this.message = message;
    setTimeout(() => (this.message = ''), 2600);
  }
}

bootstrapApplication(AppComponent, {
  providers: [provideHttpClient()]
}).catch((error) => console.error(error));
