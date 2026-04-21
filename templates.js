/* =========================================================
   TEMPLATES — dominios de negocio ricos para el Módulo 2
   =========================================================
   Formato de cada field:
   {
     k:        nombre de columna
     t:        tipo DBML (integer, varchar(n), decimal(p,s), timestamp, date, boolean, text)
     pk?:      primary key (boolean)
     inc?:     increment (boolean, solo válido con pk)
     nn?:      not null (boolean)
     unique?:  unique (boolean)
     ref?:     'tabla.columna' — foreign key
     default?: valor literal en formato DBML. Strings con comillas: "'COP'"; expresiones: "`now()`"; booleans/numbers: "true" | "0"
     note?:    comentario (string)
   }

   Formato de entity:
   {
     name:     nombre de tabla (plural, snake_case)
     fields:   [ ...field ]
     indexes?: [ { cols: ['a','b'], unique?: true, pk?: true } ]
     records?: { cols: ['id','nombre'], rows: [ [1,'Carlos'], [2,'María'] ] }
   }

   Formato de template:
   {
     keywords:    palabras que disparan este template
     projectName: nombre human-readable del proyecto
     tagline:     descripción corta (1 línea)
     entities:    [ ...entity ]
   }
========================================================= */

const DOMAIN_TEMPLATES = {

  /* ========== FINANZAS PERSONALES (ejemplo completo) ========== */
  finanzas_personales: {
    keywords: ['finanzas', 'finanzas personales', 'presupuesto', 'budget', 'gastos', 'ahorro', 'dinero', 'bolsillo'],
    projectName: 'Finanzas Personales',
    tagline: 'Control de cuentas, gastos, presupuestos y metas de ahorro',
    entities: [
      {
        name: 'usuarios',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'correo', t: 'varchar(150)', nn: true, unique: true },
          { k: 'password_hash', t: 'varchar(255)', nn: true },
          { k: 'moneda_default', t: 'varchar(3)', nn: true, default: "'COP'", note: 'ISO 4217' },
          { k: 'fecha_registro', t: 'timestamp', nn: true, default: '`now()`' },
          { k: 'activo', t: 'boolean', nn: true, default: 'true' }
        ],
        records: {
          cols: ['id', 'nombre', 'correo', 'moneda_default'],
          rows: [
            [1, 'Carlos Reyes', 'carlos@ejemplo.com', 'COP'],
            [2, 'María López', 'maria@ejemplo.com', 'COP']
          ]
        }
      },
      {
        name: 'cuentas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'tipo', t: 'varchar(20)', nn: true, note: 'corriente | ahorros | efectivo | credito | inversion' },
          { k: 'saldo_inicial', t: 'decimal(15,2)', nn: true, default: '0' },
          { k: 'saldo_actual', t: 'decimal(15,2)', nn: true, default: '0', note: 'Se actualiza en cada transaccion' },
          { k: 'moneda', t: 'varchar(3)', nn: true, default: "'COP'" },
          { k: 'color', t: 'varchar(7)', note: 'Hex: #3B82F6' },
          { k: 'activa', t: 'boolean', nn: true, default: 'true' },
          { k: 'fecha_creacion', t: 'timestamp', nn: true, default: '`now()`' }
        ],
        records: {
          cols: ['id', 'usuario_id', 'nombre', 'tipo', 'saldo_inicial', 'saldo_actual'],
          rows: [
            [1, 1, 'Bancolombia Nómina', 'corriente', 3500000, 2850000],
            [2, 1, 'Daviplata', 'ahorros', 800000, 950000],
            [3, 1, 'Efectivo billetera', 'efectivo', 150000, 80000],
            [4, 2, 'Cuenta corriente', 'corriente', 5000000, 4200000]
          ]
        }
      },
      {
        name: 'categorias',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', ref: 'usuarios.id', note: 'NULL = categoría del sistema' },
          { k: 'nombre', t: 'varchar(80)', nn: true },
          { k: 'tipo', t: 'varchar(15)', nn: true, note: 'gasto | ingreso | transferencia' },
          { k: 'icono', t: 'varchar(50)' },
          { k: 'color', t: 'varchar(7)' },
          { k: 'activa', t: 'boolean', nn: true, default: 'true' }
        ],
        records: {
          cols: ['id', 'usuario_id', 'nombre', 'tipo'],
          rows: [
            [1, null, 'Salario', 'ingreso'],
            [2, null, 'Alimentación', 'gasto'],
            [3, null, 'Transporte', 'gasto'],
            [4, null, 'Servicios', 'gasto'],
            [5, null, 'Entretenimiento', 'gasto'],
            [6, null, 'Transferencia', 'transferencia'],
            [7, 1, 'Freelance', 'ingreso'],
            [8, 1, 'Mascota', 'gasto']
          ]
        }
      },
      {
        name: 'transacciones',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'cuenta_id', t: 'integer', nn: true, ref: 'cuentas.id' },
          { k: 'categoria_id', t: 'integer', nn: true, ref: 'categorias.id' },
          { k: 'monto', t: 'decimal(15,2)', nn: true, note: 'Siempre positivo. El tipo define si suma o resta' },
          { k: 'tipo', t: 'varchar(15)', nn: true, note: 'gasto | ingreso | transferencia' },
          { k: 'descripcion', t: 'varchar(255)' },
          { k: 'fecha', t: 'date', nn: true },
          { k: 'nota', t: 'text' },
          { k: 'fecha_registro', t: 'timestamp', nn: true, default: '`now()`' }
        ],
        records: {
          cols: ['id', 'cuenta_id', 'categoria_id', 'monto', 'tipo', 'descripcion', 'fecha'],
          rows: [
            [1, 1, 1, 3500000, 'ingreso', 'Salario mayo', '2026-05-01'],
            [2, 1, 2, 85000, 'gasto', 'Mercado Éxito', '2026-05-03'],
            [3, 1, 3, 12000, 'gasto', 'TransMilenio semana', '2026-05-04'],
            [4, 1, 5, 45000, 'gasto', 'Netflix + Spotify', '2026-05-05'],
            [5, 1, 6, 200000, 'transferencia', 'Paso a Daviplata', '2026-05-06'],
            [6, 2, 6, 200000, 'transferencia', 'Recibo de Bancolombia', '2026-05-06'],
            [7, 1, 7, 450000, 'ingreso', 'Proyecto diseño web', '2026-05-10'],
            [8, 3, 2, 18000, 'gasto', 'Almuerzo', '2026-05-12']
          ]
        }
      },
      {
        name: 'transferencias',
        note: 'Una transferencia genera DOS transacciones. Esta tabla las une.',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'transaccion_origen_id', t: 'integer', nn: true, ref: 'transacciones.id' },
          { k: 'transaccion_destino_id', t: 'integer', nn: true, ref: 'transacciones.id' },
          { k: 'comision', t: 'decimal(10,2)', default: '0' }
        ],
        records: {
          cols: ['id', 'transaccion_origen_id', 'transaccion_destino_id', 'comision'],
          rows: [[1, 5, 6, 0]]
        }
      },
      {
        name: 'presupuestos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'categoria_id', t: 'integer', nn: true, ref: 'categorias.id' },
          { k: 'monto_limite', t: 'decimal(15,2)', nn: true },
          { k: 'periodo', t: 'varchar(10)', nn: true, note: 'mensual | semanal | anual' },
          { k: 'mes', t: 'integer', note: '1-12, NULL si es semanal o anual' },
          { k: 'anio', t: 'integer', nn: true },
          { k: 'alerta_porcentaje', t: 'integer', default: '80', note: 'Alerta cuando el gasto llega al X% del límite' }
        ],
        records: {
          cols: ['id', 'usuario_id', 'categoria_id', 'monto_limite', 'periodo', 'mes', 'anio'],
          rows: [
            [1, 1, 2, 400000, 'mensual', 5, 2026],
            [2, 1, 3, 100000, 'mensual', 5, 2026],
            [3, 1, 5, 150000, 'mensual', 5, 2026]
          ]
        }
      },
      {
        name: 'metas_ahorro',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'cuenta_id', t: 'integer', ref: 'cuentas.id', note: 'Cuenta donde se acumula el ahorro' },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'monto_objetivo', t: 'decimal(15,2)', nn: true },
          { k: 'monto_actual', t: 'decimal(15,2)', nn: true, default: '0' },
          { k: 'fecha_objetivo', t: 'date' },
          { k: 'completada', t: 'boolean', nn: true, default: 'false' },
          { k: 'fecha_creacion', t: 'timestamp', nn: true, default: '`now()`' }
        ],
        records: {
          cols: ['id', 'usuario_id', 'cuenta_id', 'nombre', 'monto_objetivo', 'monto_actual'],
          rows: [
            [1, 1, 2, 'Fondo de emergencia', 3000000, 950000],
            [2, 1, 2, 'Viaje a Cartagena', 1500000, 200000]
          ]
        }
      },
      {
        name: 'etiquetas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'nombre', t: 'varchar(50)', nn: true },
          { k: 'color', t: 'varchar(7)' }
        ],
        indexes: [{ cols: ['usuario_id', 'nombre'], unique: true }],
        records: {
          cols: ['id', 'usuario_id', 'nombre', 'color'],
          rows: [
            [1, 1, 'trabajo', '#3B82F6'],
            [2, 1, 'urgente', '#EF4444'],
            [3, 1, 'recurrente', '#8B5CF6']
          ]
        }
      },
      {
        name: 'transaccion_etiquetas',
        note: 'N:M entre transacciones y etiquetas',
        fields: [
          { k: 'transaccion_id', t: 'integer', nn: true, ref: 'transacciones.id' },
          { k: 'etiqueta_id', t: 'integer', nn: true, ref: 'etiquetas.id' },
          { k: 'asignada_en', t: 'timestamp', default: '`now()`' }
        ],
        indexes: [{ cols: ['transaccion_id', 'etiqueta_id'], pk: true }],
        records: {
          cols: ['transaccion_id', 'etiqueta_id'],
          rows: [[1, 3], [2, 3], [4, 3], [7, 1]]
        }
      }
    ]
  },

  /* ========== DELIVERY ========== */
  delivery: {
    keywords: ['delivery', 'domicilio', 'reparto', 'food', 'rappi', 'ifood', 'comida a domicilio'],
    projectName: 'App de Delivery',
    tagline: 'Pedidos de comida con repartidores y restaurantes',
    entities: [
      {
        name: 'clientes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'telefono', t: 'varchar(20)', nn: true, unique: true },
          { k: 'correo', t: 'varchar(150)', unique: true },
          { k: 'direccion', t: 'varchar(255)' },
          { k: 'fecha_registro', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'restaurantes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(120)', nn: true },
          { k: 'categoria', t: 'varchar(50)', note: 'pizza | sushi | colombiana | ...' },
          { k: 'direccion', t: 'varchar(255)', nn: true },
          { k: 'rating', t: 'decimal(3,2)', default: '0' },
          { k: 'activo', t: 'boolean', nn: true, default: 'true' }
        ]
      },
      {
        name: 'platos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'restaurante_id', t: 'integer', nn: true, ref: 'restaurantes.id' },
          { k: 'nombre', t: 'varchar(120)', nn: true },
          { k: 'descripcion', t: 'varchar(255)' },
          { k: 'precio', t: 'decimal(10,2)', nn: true },
          { k: 'disponible', t: 'boolean', nn: true, default: 'true' }
        ]
      },
      {
        name: 'repartidores',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'telefono', t: 'varchar(20)', nn: true },
          { k: 'vehiculo', t: 'varchar(30)', note: 'moto | bicicleta | carro' },
          { k: 'zona', t: 'varchar(50)' },
          { k: 'disponible', t: 'boolean', nn: true, default: 'true' }
        ]
      },
      {
        name: 'pedidos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'cliente_id', t: 'integer', nn: true, ref: 'clientes.id' },
          { k: 'restaurante_id', t: 'integer', nn: true, ref: 'restaurantes.id' },
          { k: 'repartidor_id', t: 'integer', ref: 'repartidores.id' },
          { k: 'subtotal', t: 'decimal(10,2)', nn: true },
          { k: 'costo_envio', t: 'decimal(10,2)', nn: true, default: '0' },
          { k: 'total', t: 'decimal(10,2)', nn: true },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'pendiente'", note: 'pendiente | aceptado | en_camino | entregado | cancelado' },
          { k: 'fecha_pedido', t: 'timestamp', nn: true, default: '`now()`' },
          { k: 'fecha_entrega', t: 'timestamp' }
        ]
      },
      {
        name: 'items_pedido',
        note: 'Línea de detalle del pedido — plato + cantidad',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'pedido_id', t: 'integer', nn: true, ref: 'pedidos.id' },
          { k: 'plato_id', t: 'integer', nn: true, ref: 'platos.id' },
          { k: 'cantidad', t: 'integer', nn: true, default: '1' },
          { k: 'precio_unitario', t: 'decimal(10,2)', nn: true, note: 'Snapshot del precio al momento del pedido' }
        ]
      }
    ]
  },

  /* ========== CLÍNICA ========== */
  clinica: {
    keywords: ['clinica', 'clínica', 'hospital', 'medico', 'médico', 'salud', 'citas', 'consultorio', 'eps'],
    projectName: 'Clínica Médica',
    tagline: 'Pacientes, médicos, citas, diagnósticos y recetas',
    entities: [
      {
        name: 'pacientes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'cedula', t: 'varchar(20)', nn: true, unique: true },
          { k: 'fecha_nacimiento', t: 'date', nn: true },
          { k: 'sexo', t: 'varchar(1)', note: 'M | F | O' },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'correo', t: 'varchar(150)' },
          { k: 'eps', t: 'varchar(80)' }
        ]
      },
      {
        name: 'especialidades',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(80)', nn: true, unique: true },
          { k: 'descripcion', t: 'varchar(255)' }
        ]
      },
      {
        name: 'medicos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'especialidad_id', t: 'integer', nn: true, ref: 'especialidades.id' },
          { k: 'licencia', t: 'varchar(30)', nn: true, unique: true },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'activo', t: 'boolean', nn: true, default: 'true' }
        ]
      },
      {
        name: 'citas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'paciente_id', t: 'integer', nn: true, ref: 'pacientes.id' },
          { k: 'medico_id', t: 'integer', nn: true, ref: 'medicos.id' },
          { k: 'fecha_hora', t: 'timestamp', nn: true },
          { k: 'motivo', t: 'varchar(255)' },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'agendada'", note: 'agendada | atendida | cancelada | no_show' }
        ]
      },
      {
        name: 'diagnosticos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'cita_id', t: 'integer', nn: true, ref: 'citas.id' },
          { k: 'codigo_cie10', t: 'varchar(10)', nn: true, note: 'Código CIE-10 de la OMS' },
          { k: 'descripcion', t: 'text', nn: true },
          { k: 'observaciones', t: 'text' }
        ]
      },
      {
        name: 'recetas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'diagnostico_id', t: 'integer', nn: true, ref: 'diagnosticos.id' },
          { k: 'medicamento', t: 'varchar(120)', nn: true },
          { k: 'dosis', t: 'varchar(80)', nn: true, note: 'ej: 500mg cada 8 horas' },
          { k: 'duracion_dias', t: 'integer', nn: true },
          { k: 'indicaciones', t: 'text' }
        ]
      }
    ]
  },

  /* ========== E-COMMERCE ========== */
  ecommerce: {
    keywords: ['ecommerce', 'e-commerce', 'tienda', 'shop', 'venta', 'producto', 'carrito', 'comercio'],
    projectName: 'E-commerce',
    tagline: 'Catálogo, carrito, órdenes y pagos',
    entities: [
      {
        name: 'usuarios',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'correo', t: 'varchar(150)', nn: true, unique: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'password_hash', t: 'varchar(255)', nn: true },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'fecha_registro', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'categorias',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(80)', nn: true },
          { k: 'slug', t: 'varchar(80)', nn: true, unique: true },
          { k: 'padre_id', t: 'integer', ref: 'categorias.id', note: 'Árbol de categorías' }
        ]
      },
      {
        name: 'productos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'sku', t: 'varchar(32)', nn: true, unique: true },
          { k: 'nombre', t: 'varchar(150)', nn: true },
          { k: 'descripcion', t: 'text' },
          { k: 'precio', t: 'decimal(10,2)', nn: true },
          { k: 'stock', t: 'integer', nn: true, default: '0' },
          { k: 'activo', t: 'boolean', nn: true, default: 'true' }
        ]
      },
      {
        name: 'producto_categorias',
        note: 'N:M — un producto puede estar en varias categorías',
        fields: [
          { k: 'producto_id', t: 'integer', nn: true, ref: 'productos.id' },
          { k: 'categoria_id', t: 'integer', nn: true, ref: 'categorias.id' }
        ],
        indexes: [{ cols: ['producto_id', 'categoria_id'], pk: true }]
      },
      {
        name: 'carritos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'creado_en', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'items_carrito',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'carrito_id', t: 'integer', nn: true, ref: 'carritos.id' },
          { k: 'producto_id', t: 'integer', nn: true, ref: 'productos.id' },
          { k: 'cantidad', t: 'integer', nn: true, default: '1' }
        ]
      },
      {
        name: 'ordenes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'total', t: 'decimal(10,2)', nn: true },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'pendiente'", note: 'pendiente | pagada | enviada | entregada | cancelada' },
          { k: 'fecha', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'items_orden',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'orden_id', t: 'integer', nn: true, ref: 'ordenes.id' },
          { k: 'producto_id', t: 'integer', nn: true, ref: 'productos.id' },
          { k: 'cantidad', t: 'integer', nn: true },
          { k: 'precio_unitario', t: 'decimal(10,2)', nn: true, note: 'Snapshot al momento de la compra' }
        ]
      },
      {
        name: 'pagos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'orden_id', t: 'integer', nn: true, ref: 'ordenes.id' },
          { k: 'metodo', t: 'varchar(20)', nn: true, note: 'tarjeta | pse | efectivo' },
          { k: 'monto', t: 'decimal(10,2)', nn: true },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'procesando'" },
          { k: 'fecha', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      }
    ]
  },

  /* ========== HOTEL ========== */
  hotel: {
    keywords: ['hotel', 'reserva', 'habitacion', 'habitación', 'booking', 'hospedaje', 'hostal', 'airbnb'],
    projectName: 'Reservas de Hotel',
    tagline: 'Huéspedes, habitaciones, reservas y servicios',
    entities: [
      {
        name: 'huespedes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'documento', t: 'varchar(30)', nn: true, unique: true, note: 'Cédula o pasaporte' },
          { k: 'correo', t: 'varchar(150)' },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'pais', t: 'varchar(50)' }
        ]
      },
      {
        name: 'tipos_habitacion',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(50)', nn: true, note: 'estándar | suite | familiar | deluxe' },
          { k: 'capacidad', t: 'integer', nn: true },
          { k: 'precio_noche', t: 'decimal(10,2)', nn: true }
        ]
      },
      {
        name: 'habitaciones',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'numero', t: 'varchar(10)', nn: true, unique: true },
          { k: 'tipo_id', t: 'integer', nn: true, ref: 'tipos_habitacion.id' },
          { k: 'piso', t: 'integer' },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'disponible'", note: 'disponible | ocupada | mantenimiento' }
        ]
      },
      {
        name: 'reservas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'huesped_id', t: 'integer', nn: true, ref: 'huespedes.id' },
          { k: 'habitacion_id', t: 'integer', nn: true, ref: 'habitaciones.id' },
          { k: 'check_in', t: 'date', nn: true },
          { k: 'check_out', t: 'date', nn: true },
          { k: 'total', t: 'decimal(10,2)', nn: true },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'confirmada'" }
        ]
      },
      {
        name: 'servicios',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(80)', nn: true, note: 'desayuno | spa | lavandería | minibar' },
          { k: 'precio', t: 'decimal(10,2)', nn: true }
        ]
      },
      {
        name: 'reserva_servicios',
        note: 'N:M — servicios adicionales consumidos en una reserva',
        fields: [
          { k: 'reserva_id', t: 'integer', nn: true, ref: 'reservas.id' },
          { k: 'servicio_id', t: 'integer', nn: true, ref: 'servicios.id' },
          { k: 'cantidad', t: 'integer', nn: true, default: '1' },
          { k: 'fecha', t: 'date', nn: true, default: '`now()`' }
        ],
        indexes: [{ cols: ['reserva_id', 'servicio_id', 'fecha'], pk: true }]
      },
      {
        name: 'pagos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'reserva_id', t: 'integer', nn: true, ref: 'reservas.id' },
          { k: 'monto', t: 'decimal(10,2)', nn: true },
          { k: 'metodo', t: 'varchar(20)', nn: true },
          { k: 'fecha', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      }
    ]
  },

  /* ========== BIBLIOTECA ========== */
  biblioteca: {
    keywords: ['biblioteca', 'libro', 'prestamo', 'préstamo', 'lector'],
    projectName: 'Biblioteca',
    tagline: 'Libros, ejemplares, lectores y préstamos',
    entities: [
      {
        name: 'lectores',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'documento', t: 'varchar(20)', nn: true, unique: true },
          { k: 'correo', t: 'varchar(150)' },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'fecha_alta', t: 'date', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'autores',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(120)', nn: true },
          { k: 'nacionalidad', t: 'varchar(50)' },
          { k: 'anio_nacimiento', t: 'integer' }
        ]
      },
      {
        name: 'libros',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'isbn', t: 'varchar(20)', nn: true, unique: true },
          { k: 'titulo', t: 'varchar(200)', nn: true },
          { k: 'anio_publicacion', t: 'integer' },
          { k: 'genero', t: 'varchar(50)' }
        ]
      },
      {
        name: 'libro_autores',
        note: 'N:M — un libro puede tener varios autores',
        fields: [
          { k: 'libro_id', t: 'integer', nn: true, ref: 'libros.id' },
          { k: 'autor_id', t: 'integer', nn: true, ref: 'autores.id' }
        ],
        indexes: [{ cols: ['libro_id', 'autor_id'], pk: true }]
      },
      {
        name: 'ejemplares',
        note: 'Cada libro físico es un ejemplar con su propio código',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'libro_id', t: 'integer', nn: true, ref: 'libros.id' },
          { k: 'codigo', t: 'varchar(30)', nn: true, unique: true },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'disponible'", note: 'disponible | prestado | perdido | restauracion' }
        ]
      },
      {
        name: 'prestamos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'lector_id', t: 'integer', nn: true, ref: 'lectores.id' },
          { k: 'ejemplar_id', t: 'integer', nn: true, ref: 'ejemplares.id' },
          { k: 'fecha_prestamo', t: 'date', nn: true, default: '`now()`' },
          { k: 'fecha_devolucion_prevista', t: 'date', nn: true },
          { k: 'fecha_devolucion_real', t: 'date' },
          { k: 'devuelto', t: 'boolean', nn: true, default: 'false' }
        ]
      },
      {
        name: 'multas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'prestamo_id', t: 'integer', nn: true, ref: 'prestamos.id' },
          { k: 'monto', t: 'decimal(10,2)', nn: true },
          { k: 'dias_retraso', t: 'integer', nn: true },
          { k: 'pagada', t: 'boolean', nn: true, default: 'false' }
        ]
      }
    ]
  },

  /* ========== EDUCACIÓN ========== */
  educacion: {
    keywords: ['escuela', 'colegio', 'universidad', 'curso', 'estudiante', 'plataforma', 'academia', 'educacion', 'educación'],
    projectName: 'Plataforma Educativa',
    tagline: 'Estudiantes, docentes, cursos, matrículas y calificaciones',
    entities: [
      {
        name: 'estudiantes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'documento', t: 'varchar(20)', nn: true, unique: true },
          { k: 'correo', t: 'varchar(150)', nn: true, unique: true },
          { k: 'fecha_nacimiento', t: 'date' }
        ]
      },
      {
        name: 'docentes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'correo', t: 'varchar(150)', nn: true, unique: true },
          { k: 'titulo', t: 'varchar(80)', note: 'PhD | MSc | Ing...' },
          { k: 'departamento', t: 'varchar(80)' }
        ]
      },
      {
        name: 'cursos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'codigo', t: 'varchar(20)', nn: true, unique: true },
          { k: 'nombre', t: 'varchar(120)', nn: true },
          { k: 'creditos', t: 'integer', nn: true, default: '3' },
          { k: 'docente_id', t: 'integer', ref: 'docentes.id' }
        ]
      },
      {
        name: 'periodos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(30)', nn: true, note: 'ej: 2026-1, 2026-2' },
          { k: 'fecha_inicio', t: 'date', nn: true },
          { k: 'fecha_fin', t: 'date', nn: true }
        ]
      },
      {
        name: 'matriculas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'estudiante_id', t: 'integer', nn: true, ref: 'estudiantes.id' },
          { k: 'curso_id', t: 'integer', nn: true, ref: 'cursos.id' },
          { k: 'periodo_id', t: 'integer', nn: true, ref: 'periodos.id' },
          { k: 'fecha_matricula', t: 'timestamp', nn: true, default: '`now()`' }
        ],
        indexes: [{ cols: ['estudiante_id', 'curso_id', 'periodo_id'], unique: true }]
      },
      {
        name: 'calificaciones',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'matricula_id', t: 'integer', nn: true, ref: 'matriculas.id' },
          { k: 'tipo', t: 'varchar(30)', nn: true, note: 'parcial_1 | parcial_2 | final | taller' },
          { k: 'nota', t: 'decimal(3,1)', nn: true, note: '0.0 a 5.0' },
          { k: 'fecha', t: 'date', nn: true }
        ]
      }
    ]
  },

  /* ========== GIMNASIO / FITNESS ========== */
  gimnasio: {
    keywords: ['gimnasio', 'gym', 'fitness', 'crossfit', 'entrenamiento', 'rutina'],
    projectName: 'Gimnasio / Fitness',
    tagline: 'Socios, membresías, clases y asistencias',
    entities: [
      {
        name: 'socios',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'documento', t: 'varchar(20)', nn: true, unique: true },
          { k: 'correo', t: 'varchar(150)' },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'fecha_ingreso', t: 'date', nn: true, default: '`now()`' },
          { k: 'activo', t: 'boolean', nn: true, default: 'true' }
        ]
      },
      {
        name: 'planes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(50)', nn: true, note: 'Mensual | Trimestral | Anual' },
          { k: 'duracion_dias', t: 'integer', nn: true },
          { k: 'precio', t: 'decimal(10,2)', nn: true },
          { k: 'acceso_clases', t: 'boolean', nn: true, default: 'true' }
        ]
      },
      {
        name: 'membresias',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'socio_id', t: 'integer', nn: true, ref: 'socios.id' },
          { k: 'plan_id', t: 'integer', nn: true, ref: 'planes.id' },
          { k: 'fecha_inicio', t: 'date', nn: true },
          { k: 'fecha_fin', t: 'date', nn: true },
          { k: 'monto_pagado', t: 'decimal(10,2)', nn: true },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'activa'" }
        ]
      },
      {
        name: 'instructores',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'especialidad', t: 'varchar(80)' },
          { k: 'telefono', t: 'varchar(20)' }
        ]
      },
      {
        name: 'clases',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(80)', nn: true, note: 'spinning | yoga | funcional | pilates' },
          { k: 'instructor_id', t: 'integer', nn: true, ref: 'instructores.id' },
          { k: 'fecha_hora', t: 'timestamp', nn: true },
          { k: 'capacidad_max', t: 'integer', nn: true, default: '20' }
        ]
      },
      {
        name: 'reservas_clase',
        note: 'N:M — socios inscritos en clases',
        fields: [
          { k: 'socio_id', t: 'integer', nn: true, ref: 'socios.id' },
          { k: 'clase_id', t: 'integer', nn: true, ref: 'clases.id' },
          { k: 'asistio', t: 'boolean', nn: true, default: 'false' },
          { k: 'reservada_en', t: 'timestamp', nn: true, default: '`now()`' }
        ],
        indexes: [{ cols: ['socio_id', 'clase_id'], pk: true }]
      }
    ]
  },

  /* ========== INMOBILIARIA ========== */
  inmobiliaria: {
    keywords: ['inmobiliaria', 'finca raiz', 'finca raíz', 'inmueble', 'propiedad', 'arriendo', 'alquiler'],
    projectName: 'Inmobiliaria',
    tagline: 'Inmuebles, agentes, visitas y contratos',
    entities: [
      {
        name: 'agentes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'correo', t: 'varchar(150)', nn: true, unique: true },
          { k: 'telefono', t: 'varchar(20)', nn: true },
          { k: 'licencia', t: 'varchar(30)', unique: true }
        ]
      },
      {
        name: 'propietarios',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'documento', t: 'varchar(20)', nn: true, unique: true },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'correo', t: 'varchar(150)' }
        ]
      },
      {
        name: 'inmuebles',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'propietario_id', t: 'integer', nn: true, ref: 'propietarios.id' },
          { k: 'agente_id', t: 'integer', nn: true, ref: 'agentes.id' },
          { k: 'tipo', t: 'varchar(20)', nn: true, note: 'apartamento | casa | local | oficina | bodega' },
          { k: 'operacion', t: 'varchar(10)', nn: true, note: 'venta | arriendo' },
          { k: 'direccion', t: 'varchar(255)', nn: true },
          { k: 'ciudad', t: 'varchar(80)', nn: true },
          { k: 'area_m2', t: 'decimal(8,2)' },
          { k: 'habitaciones', t: 'integer' },
          { k: 'banos', t: 'integer' },
          { k: 'precio', t: 'decimal(15,2)', nn: true },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'disponible'" },
          { k: 'fecha_publicacion', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'clientes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'correo', t: 'varchar(150)' },
          { k: 'telefono', t: 'varchar(20)', nn: true }
        ]
      },
      {
        name: 'visitas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'inmueble_id', t: 'integer', nn: true, ref: 'inmuebles.id' },
          { k: 'cliente_id', t: 'integer', nn: true, ref: 'clientes.id' },
          { k: 'fecha_hora', t: 'timestamp', nn: true },
          { k: 'notas', t: 'text' }
        ]
      },
      {
        name: 'contratos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'inmueble_id', t: 'integer', nn: true, ref: 'inmuebles.id' },
          { k: 'cliente_id', t: 'integer', nn: true, ref: 'clientes.id' },
          { k: 'tipo', t: 'varchar(10)', nn: true, note: 'venta | arriendo' },
          { k: 'monto', t: 'decimal(15,2)', nn: true },
          { k: 'fecha_inicio', t: 'date', nn: true },
          { k: 'fecha_fin', t: 'date', note: 'NULL si es venta' },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'activo'" }
        ]
      }
    ]
  },

  /* ========== CRM / VENTAS ========== */
  crm_ventas: {
    keywords: ['crm', 'ventas', 'lead', 'oportunidad', 'pipeline', 'comercial'],
    projectName: 'CRM de Ventas',
    tagline: 'Contactos, empresas, oportunidades y actividades',
    entities: [
      {
        name: 'usuarios',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'correo', t: 'varchar(150)', nn: true, unique: true },
          { k: 'rol', t: 'varchar(20)', nn: true, default: "'vendedor'", note: 'admin | gerente | vendedor' }
        ]
      },
      {
        name: 'empresas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(150)', nn: true },
          { k: 'nit', t: 'varchar(20)', unique: true },
          { k: 'industria', t: 'varchar(80)' },
          { k: 'sitio_web', t: 'varchar(255)' },
          { k: 'pais', t: 'varchar(50)' }
        ]
      },
      {
        name: 'contactos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'empresa_id', t: 'integer', ref: 'empresas.id' },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'cargo', t: 'varchar(80)' },
          { k: 'correo', t: 'varchar(150)', unique: true },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'fecha_creacion', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'oportunidades',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'contacto_id', t: 'integer', nn: true, ref: 'contactos.id' },
          { k: 'asignado_a', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'titulo', t: 'varchar(150)', nn: true },
          { k: 'valor_estimado', t: 'decimal(15,2)', nn: true },
          { k: 'etapa', t: 'varchar(20)', nn: true, default: "'prospecto'", note: 'prospecto | contacto | propuesta | negociacion | ganada | perdida' },
          { k: 'probabilidad', t: 'integer', note: '0-100' },
          { k: 'fecha_cierre_estimada', t: 'date' },
          { k: 'fecha_creacion', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'actividades',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'oportunidad_id', t: 'integer', ref: 'oportunidades.id' },
          { k: 'contacto_id', t: 'integer', ref: 'contactos.id' },
          { k: 'usuario_id', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'tipo', t: 'varchar(20)', nn: true, note: 'llamada | correo | reunion | nota' },
          { k: 'descripcion', t: 'text' },
          { k: 'fecha', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      }
    ]
  },

  /* ========== EVENTOS ========== */
  eventos: {
    keywords: ['evento', 'boda', 'conferencia', 'concierto', 'seminario', 'workshop', 'congreso'],
    projectName: 'Gestión de Eventos',
    tagline: 'Eventos, asistentes, boletas y ponentes',
    entities: [
      {
        name: 'eventos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(150)', nn: true },
          { k: 'tipo', t: 'varchar(30)', note: 'conferencia | concierto | boda | taller' },
          { k: 'descripcion', t: 'text' },
          { k: 'fecha_inicio', t: 'timestamp', nn: true },
          { k: 'fecha_fin', t: 'timestamp', nn: true },
          { k: 'lugar', t: 'varchar(200)', nn: true },
          { k: 'ciudad', t: 'varchar(80)' },
          { k: 'capacidad', t: 'integer', nn: true },
          { k: 'estado', t: 'varchar(20)', nn: true, default: "'publicado'", note: 'borrador | publicado | agotado | cancelado' }
        ]
      },
      {
        name: 'asistentes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'correo', t: 'varchar(150)', nn: true },
          { k: 'telefono', t: 'varchar(20)' },
          { k: 'documento', t: 'varchar(20)' }
        ]
      },
      {
        name: 'tipos_boleta',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'evento_id', t: 'integer', nn: true, ref: 'eventos.id' },
          { k: 'nombre', t: 'varchar(50)', nn: true, note: 'general | VIP | estudiante | early bird' },
          { k: 'precio', t: 'decimal(10,2)', nn: true },
          { k: 'cupo', t: 'integer', nn: true }
        ]
      },
      {
        name: 'boletas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'tipo_boleta_id', t: 'integer', nn: true, ref: 'tipos_boleta.id' },
          { k: 'asistente_id', t: 'integer', nn: true, ref: 'asistentes.id' },
          { k: 'codigo_qr', t: 'varchar(80)', nn: true, unique: true },
          { k: 'usada', t: 'boolean', nn: true, default: 'false' },
          { k: 'fecha_compra', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'ponentes',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'bio', t: 'text' },
          { k: 'empresa', t: 'varchar(120)' },
          { k: 'foto_url', t: 'varchar(255)' }
        ]
      },
      {
        name: 'charlas',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'evento_id', t: 'integer', nn: true, ref: 'eventos.id' },
          { k: 'ponente_id', t: 'integer', nn: true, ref: 'ponentes.id' },
          { k: 'titulo', t: 'varchar(200)', nn: true },
          { k: 'fecha_hora', t: 'timestamp', nn: true },
          { k: 'duracion_min', t: 'integer', nn: true, default: '45' }
        ]
      }
    ]
  },

  /* ========== GENÉRICO (fallback) ========== */
  generico: {
    keywords: [],
    projectName: 'Sistema Genérico',
    tagline: 'Usuarios, recursos y transacciones — plantilla base para personalizar',
    entities: [
      {
        name: 'usuarios',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(100)', nn: true },
          { k: 'correo', t: 'varchar(150)', nn: true, unique: true },
          { k: 'password_hash', t: 'varchar(255)', nn: true },
          { k: 'rol', t: 'varchar(20)', nn: true, default: "'usuario'" },
          { k: 'activo', t: 'boolean', nn: true, default: 'true' },
          { k: 'fecha_registro', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'categorias',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'nombre', t: 'varchar(80)', nn: true, unique: true },
          { k: 'descripcion', t: 'varchar(255)' }
        ]
      },
      {
        name: 'recursos',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'categoria_id', t: 'integer', ref: 'categorias.id' },
          { k: 'nombre', t: 'varchar(120)', nn: true },
          { k: 'descripcion', t: 'text' },
          { k: 'activo', t: 'boolean', nn: true, default: 'true' }
        ]
      },
      {
        name: 'transacciones',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', nn: true, ref: 'usuarios.id' },
          { k: 'recurso_id', t: 'integer', nn: true, ref: 'recursos.id' },
          { k: 'monto', t: 'decimal(10,2)' },
          { k: 'fecha', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      },
      {
        name: 'logs',
        fields: [
          { k: 'id', t: 'integer', pk: true, inc: true },
          { k: 'usuario_id', t: 'integer', ref: 'usuarios.id' },
          { k: 'accion', t: 'varchar(80)', nn: true },
          { k: 'detalles', t: 'text' },
          { k: 'fecha', t: 'timestamp', nn: true, default: '`now()`' }
        ]
      }
    ]
  }
};

/* =========================================================
   Selector de template — keywords + fuzzy
   ========================================================= */
function pickTemplate(query) {
  const s = (query || '').toLowerCase();
  const ranked = [];
  for (const [key, tpl] of Object.entries(DOMAIN_TEMPLATES)) {
    if (key === 'generico') continue;
    for (const kw of tpl.keywords) {
      if (s.includes(kw.toLowerCase())) {
        ranked.push({ key, tpl, score: kw.length });
      }
    }
  }
  if (ranked.length) {
    ranked.sort((a, b) => b.score - a.score);
    return { key: ranked[0].key, tpl: ranked[0].tpl, matched: true };
  }
  return { key: 'generico', tpl: DOMAIN_TEMPLATES.generico, matched: false };
}

/* =========================================================
   Inferencia de tipos — para cuando se agrega un campo manual
   ========================================================= */
function inferFieldFromName(name) {
  const n = name.toLowerCase().trim();
  if (n === 'id') return { k: 'id', t: 'integer', pk: true, inc: true };
  if (/_id$/.test(n)) {
    const target = n.replace(/_id$/, '');
    return { k: n, t: 'integer', nn: true, ref: target + 's.id' };
  }
  if (/(correo|email)/.test(n))                return { k: n, t: 'varchar(150)', unique: true };
  if (/password|clave|hash/.test(n))           return { k: n, t: 'varchar(255)', nn: true };
  if (/telefono|teléfono|celular|movil/.test(n)) return { k: n, t: 'varchar(20)' };
  if (/^url$|sitio_web|web|enlace|link/.test(n)) return { k: n, t: 'varchar(255)' };
  if (/descripcion|descripción|bio|nota|observ/.test(n)) return { k: n, t: 'text' };
  if (/precio|monto|saldo|total|subtotal|costo|pago|valor/.test(n)) return { k: n, t: 'decimal(15,2)' };
  if (/rating|puntaje|porcent/.test(n))        return { k: n, t: 'decimal(5,2)' };
  if (/stock|cantidad|numero|número|capacidad|edad|anio|año/.test(n)) return { k: n, t: 'integer' };
  if (/_en$|registrad|creacion|creación|actualizacion|actualización|modificacion|modificación/.test(n)) return { k: n, t: 'timestamp', default: '`now()`' };
  if (/^fecha_(creacion|creación|registro|actualizacion|actualización|modificacion|modificación)/.test(n)) return { k: n, t: 'timestamp', default: '`now()`' };
  if (/^fecha/.test(n))                         return { k: n, t: 'date' };
  if (/hora/.test(n))                           return { k: n, t: 'timestamp' };
  if (/activo|activa|habilitad|visible|verificad|completad|pagad/.test(n)) return { k: n, t: 'boolean', default: 'false' };
  if (/tipo|estado|categoria|categoría/.test(n)) return { k: n, t: 'varchar(20)' };
  if (/nombre|titulo|título|razon|razón/.test(n)) return { k: n, t: 'varchar(120)', nn: true };
  if (/codigo|código|sku|documento|cedula|cédula|nit/.test(n)) return { k: n, t: 'varchar(30)' };
  if (/color/.test(n))                          return { k: n, t: 'varchar(7)' };
  if (/moneda|idioma|pais|país/.test(n))        return { k: n, t: 'varchar(30)' };
  return { k: n, t: 'varchar(100)' };
}

/* =========================================================
   Generador DBML — produce código compatible con dbdiagram.io
   ========================================================= */
function toDBML(entities, options = {}) {
  const { projectName, tagline } = options;
  const lines = [];

  if (projectName) {
    const safeProj = projectName.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`Project ${safeProj} {`);
    lines.push(`  database_type: 'PostgreSQL'`);
    if (tagline) lines.push(`  Note: '${escapeSingle(tagline)}'`);
    lines.push('}');
    lines.push('');
  }

  // Tablas
  entities.forEach(entity => {
    if (entity.note) lines.push(`// ${entity.note}`);
    lines.push(`Table ${entity.name} {`);

    if (entity.fields && entity.fields.length) {
      const maxNameLen = Math.max(...entity.fields.map(f => f.k.length));
      const maxTypeLen = Math.max(...entity.fields.map(f => f.t.length));

      entity.fields.forEach(f => {
        const opts = [];
        if (f.pk) opts.push('pk');
        if (f.inc) opts.push('increment');
        if (f.nn) opts.push('not null');
        if (f.unique) opts.push('unique');
        if (f.ref) opts.push(`ref: > ${f.ref}`);
        if (f.default !== undefined && f.default !== null && f.default !== '') {
          opts.push(`default: ${f.default}`);
        }
        if (f.note) opts.push(`note: '${escapeSingle(f.note)}'`);

        const optsStr = opts.length ? ` [${opts.join(', ')}]` : '';
        const name = f.k.padEnd(maxNameLen);
        const type = opts.length ? f.t.padEnd(maxTypeLen) : f.t;
        lines.push(`  ${name} ${type}${optsStr}`.replace(/\s+$/, ''));
      });
    }

    if (entity.indexes && entity.indexes.length) {
      lines.push('');
      lines.push('  indexes {');
      entity.indexes.forEach(idx => {
        const cols = `(${idx.cols.join(', ')})`;
        const flags = [];
        if (idx.pk) flags.push('pk');
        if (idx.unique) flags.push('unique');
        const flagsStr = flags.length ? ` [${flags.join(', ')}]` : '';
        lines.push(`    ${cols}${flagsStr}`);
      });
      lines.push('  }');
    }

    lines.push('}');
    lines.push('');
  });

  // Records
  const withRecords = entities.filter(e => e.records && e.records.rows && e.records.rows.length);
  if (withRecords.length) {
    lines.push('// ─── REGISTROS DE EJEMPLO ───────────────────────');
    lines.push('');
    withRecords.forEach(e => {
      const r = e.records;
      lines.push(`Records ${e.name}(${r.cols.join(', ')}) {`);
      r.rows.forEach(row => {
        const formatted = row.map(v => formatDBMLValue(v)).join(', ');
        lines.push(`  ${formatted}`);
      });
      lines.push('}');
      lines.push('');
    });
  }

  return lines.join('\n').trimEnd();
}

function formatDBMLValue(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  return `'${String(v).replace(/'/g, "''")}'`;
}

function escapeSingle(s) {
  return String(s).replace(/'/g, "\\'");
}

/* Expone en window para que modules.js los use */
if (typeof window !== 'undefined') {
  window.DOMAIN_TEMPLATES = DOMAIN_TEMPLATES;
  window.pickTemplate = pickTemplate;
  window.inferFieldFromName = inferFieldFromName;
  window.toDBML = toDBML;
}
