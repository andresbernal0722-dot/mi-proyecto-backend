const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'logisticsuono@gmail.com',
    pass: 'lilfgayuojyztmnl', 
  },
});

// Correo de Registro
const sendRegistrationEmail = async (email, nombre) => {
    try {
      const mailOptions = {
        from: 'Suono Logística <logisticsuono@gmail.com>',
        to: email,
        subject: '¡Registro Exitoso! Bienvenido a Suono Logística',
        html: `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f4f4f4;
                    margin: 0;
                    padding: 0;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background-color: #ffffff;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                }
                .header {
                    background-color: #1a1a1a;
                    color: #ffffff;
                    padding: 20px;
                    text-align: center;
                    font-size: 24px;
                    font-weight: bold;
                }
                .content {
                    padding: 20px;
                    color: #333333;
                }
                .footer {
                    text-align: center;
                    padding: 15px;
                    font-size: 12px;
                    color: #777777;
                    background-color: #f4f4f4;
                    border-top: 1px solid #ddd;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">Suono Logística</div>
                <div class="content">
                    <p>¡Hola ${nombre}!</p>
                    <p>Nos complace informarte que tu registro ha sido exitoso. Ahora formas parte de nuestra comunidad en <strong>Suono Logística</strong>.</p>
                    <p>A partir de ahora, tendrás acceso a nuestros servicios y estarás al tanto de todas nuestras actualizaciones y promociones.</p>
                    <p>En nuestra plataforma podrás gestionar tus envíos, obtener cotizaciones y recibir soporte personalizado.</p>
                    <p>Si tienes alguna pregunta o necesitas ayuda, no dudes en contactarnos. Nuestro equipo está siempre disponible para asistirte.</p>
                    <p>¡Gracias por confiar en nosotros!</p>
                    <p>Saludos cordiales,<br>El equipo de <strong>Suono Logística</strong></p>
                </div>
                <div class="footer">
                    © 2025 Suono Logística. Todos los derechos reservados.
                </div>
            </div>
        </body>
        </html>
        `,
      };
  
      await transporter.sendMail(mailOptions);
      console.log('✅ Correo de registro enviado exitosamente a:', email);
    } catch (error) {
      console.error('❌ Error al enviar el correo de registro:', error);
      throw new Error('Error al enviar el correo');
    }
  };
  

// Correo de contacto
const sendPQRSEmail = async (email, nombre, tipoPQRS, mensaje) => {
    try {
      // Configuración de colores y textos según el tipo de PQRS
      const tiposConfig = {
        peticion: {
          color: '#3b82f6',
          icono: '📋',
          titulo: 'Petición Recibida',
          texto: 'Hemos recibido tu petición y la estamos procesando.'
        },
        queja: {
          color: '#ef4444',
          icono: '⚠️',
          titulo: 'Queja Recibida',
          texto: 'Lamentamos tu inconformidad. Estamos revisando tu caso con prioridad.'
        },
        reclamo: {
          color: '#f97316',
          icono: '🔔',
          titulo: 'Reclamo Recibido',
          texto: 'Tu reclamo es importante para nosotros. Lo estamos atendiendo de inmediato.'
        },
        sugerencia: {
          color: '#10b981',
          icono: '💡',
          titulo: 'Sugerencia Recibida',
          texto: 'Agradecemos tu sugerencia. Nos ayuda a mejorar nuestros servicios.'
        }
      };

      const config = tiposConfig[tipoPQRS] || tiposConfig.peticion;

      const mailOptions = {
        from: 'Suono Logística <logisticsuono@gmail.com>',
        to: email,
        subject: `${config.icono} ${config.titulo} - Suono Logística`,
        html: `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    margin: 0;
                    padding: 20px;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background-color: #ffffff;
                    border-radius: 16px;
                    overflow: hidden;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                }
                .header {
                    background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
                    color: #ffffff;
                    padding: 30px 20px;
                    text-align: center;
                }
                .header h1 {
                    margin: 0;
                    font-size: 28px;
                    font-weight: bold;
                }
                .badge {
                    display: inline-block;
                    background-color: ${config.color};
                    color: white;
                    padding: 8px 20px;
                    border-radius: 20px;
                    font-size: 14px;
                    font-weight: bold;
                    margin-top: 15px;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                .content {
                    padding: 40px 30px;
                    color: #333333;
                    line-height: 1.6;
                }
                .greeting {
                    font-size: 18px;
                    font-weight: bold;
                    color: #1a1a1a;
                    margin-bottom: 20px;
                }
                .message-box {
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                    border-left: 4px solid ${config.color};
                    padding: 20px;
                    border-radius: 8px;
                    margin: 25px 0;
                }
                .message-label {
                    font-weight: bold;
                    color: ${config.color};
                    font-size: 14px;
                    text-transform: uppercase;
                    margin-bottom: 10px;
                }
                .message-text {
                    color: #555;
                    font-style: italic;
                    line-height: 1.8;
                }
                .info-box {
                    background-color: #f0f9ff;
                    border: 1px solid #bae6fd;
                    border-radius: 8px;
                    padding: 20px;
                    margin: 25px 0;
                }
                .info-box p {
                    margin: 8px 0;
                    color: #0369a1;
                }
                .info-box strong {
                    color: #075985;
                }
                .cta-section {
                    text-align: center;
                    margin: 30px 0;
                }
                .cta-button {
                    display: inline-block;
                    background: linear-gradient(135deg, ${config.color} 0%, ${config.color}dd 100%);
                    color: white;
                    padding: 14px 35px;
                    text-decoration: none;
                    border-radius: 8px;
                    font-weight: bold;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                    transition: transform 0.3s;
                }
                .divider {
                    height: 1px;
                    background: linear-gradient(to right, transparent, #ddd, transparent);
                    margin: 30px 0;
                }
                .footer {
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                    text-align: center;
                    padding: 25px 20px;
                    color: #666;
                    font-size: 12px;
                    border-top: 3px solid ${config.color};
                }
                .footer strong {
                    color: #333;
                    font-size: 14px;
                }
                .social-links {
                    margin-top: 15px;
                }
                .social-links a {
                    display: inline-block;
                    margin: 0 8px;
                    color: ${config.color};
                    text-decoration: none;
                    font-weight: bold;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎵 Suono Logística</h1>
                    <div class="badge">${config.icono} ${config.titulo}</div>
                </div>
                
                <div class="content">
                    <p class="greeting">¡Hola ${nombre}! 👋</p>
                    
                    <p>${config.texto}</p>
                    
                    <div class="message-box">
                        <div class="message-label">📝 Tu mensaje:</div>
                        <div class="message-text">"${mensaje}"</div>
                    </div>

                    <div class="info-box">
                        <p><strong>📅 Tiempo estimado de respuesta:</strong></p>
                        <p>${tipoPQRS === 'queja' || tipoPQRS === 'reclamo' ? '72 horas' : '48 horas'}</p>
                        <p><strong>📧 Recibirás una respuesta en:</strong> ${email}</p>
                    </div>

                    <div class="divider"></div>

                    <p>Nuestro equipo especializado está revisando tu caso y te contactaremos a la brevedad con una respuesta detallada.</p>
                    
                    <p>Agradecemos tu comunicación, ya que nos permite mejorar continuamente la calidad de nuestros servicios audiovisuales.</p>

                    <div class="cta-section">
                        <a href="mailto:logisticsuono@gmail.com" class="cta-button">
                            💬 Contactar Soporte
                        </a>
                    </div>

                    <p style="margin-top: 30px;">Si tienes alguna pregunta adicional, no dudes en contactarnos.</p>
                    
                    <p><strong>Saludos cordiales,</strong><br>
                    El equipo de <strong>Suono Logística</strong></p>
                </div>
                
                <div class="footer">
                    <strong>Suono Logística - Soluciones Audiovisuales Profesionales</strong>
                    <p style="margin: 10px 0;">📍 Calle 123 #45-67, Bogotá, Colombia</p>
                    <p>📞 +57 (1) 234-5678 | 📱 +57 300 123 4567</p>
                    <p>📧 contacto@audiovisual.com</p>
                    
                    <div class="social-links">
                        <a href="#">Facebook</a> | 
                        <a href="#">Instagram</a> | 
                        <a href="#">LinkedIn</a>
                    </div>
                    
                    <p style="margin-top: 20px; color: #999;">
                        © ${new Date().getFullYear()} Suono Logística. Todos los derechos reservados.
                    </p>
                </div>
            </div>
        </body>
        </html>
        `,
      };

      await transporter.sendMail(mailOptions);
      console.log(`✅ Correo de ${tipoPQRS.toUpperCase()} enviado exitosamente a:`, email);
    } catch (error) {
      console.error('❌ Error al enviar el correo de PQRS:', error);
      throw new Error('Error al enviar el correo');
    }
  };
  
  
  // Correo de confirmación de reserva
const sendReservationEmail = async (reservaData) => {
  try {

    // ⛑️ Aseguramos que reservaData nunca sea undefined
    reservaData = reservaData || {};

    const {
      nombreCliente = "",
      emailCliente = "",
      nombreEvento = "",
      tipoEvento = "",
      fechaEvento = "",
      horaInicio = "",
      horaFin = "",
      direccion = "",
      descripcionEvento = "",
      telefonoCliente = "",
      empresaCliente = "",
      equiposSeleccionados = [],  // ahora sí garantizado como array
      total = 0
    } = reservaData;

    // ⛑️ Asegurar que equiposSeleccionados siempre sea un array antes de map
    const equiposArray = Array.isArray(equiposSeleccionados) ? equiposSeleccionados : [];

    // Generar la lista de equipos en HTML
    const equiposHTML = equiposArray.map(equipo => `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 10px;">${equipo.nombre}</td>
        <td style="padding: 10px; text-align: center;">${equipo.cantidad}</td>
        <td style="padding: 10px; text-align: right;">
          ${new Intl.NumberFormat('es-CO', { 
            style: 'currency', 
            currency: 'COP', 
            minimumFractionDigits: 0 
          }).format(equipo.precio)}
        </td>
        <td style="padding: 10px; text-align: right; font-weight: bold;">
          ${new Intl.NumberFormat('es-CO', { 
            style: 'currency', 
            currency: 'COP', 
            minimumFractionDigits: 0 
          }).format(equipo.precio * equipo.cantidad)}
        </td>
      </tr>
    `).join('');

    const totalFormateado = new Intl.NumberFormat('es-CO', { 
      style: 'currency', 
      currency: 'COP', 
      minimumFractionDigits: 0 
    }).format(total);


    // Mapeo de tipos de evento a emojis
    const tipoEventoEmoji = {
      'boda': '💍',
      'corporativo': '🏢',
      'cumpleanos': '🎂',
      'conferencia': '🎤',
      'concierto': '🎵',
      'graduacion': '🎓',
      'lanzamiento': '🚀',
      'otros': '🎉'
    };

    const mailOptions = {
      from: 'logisticsuono@gmail.com',
      to: emailCliente,
      subject: `✅ Solicitud de Reserva Recibida - ${nombreEvento}`,
      html: `
      <!DOCTYPE html>
      <html lang="es">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
              body {
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  background-color: #f4f4f4;
                  margin: 0;
                  padding: 0;
                  line-height: 1.6;
              }
              .container {
                  max-width: 650px;
                  margin: 20px auto;
                  background-color: #ffffff;
                  border-radius: 10px;
                  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                  overflow: hidden;
              }
              .header {
                  background: linear-gradient(135deg, #6B46C1 0%, #9333EA 100%);
                  color: #ffffff;
                  padding: 30px 20px;
                  text-align: center;
              }
              .header h1 {
                  margin: 0;
                  font-size: 28px;
                  font-weight: bold;
              }
              .header p {
                  margin: 10px 0 0 0;
                  font-size: 14px;
                  opacity: 0.9;
              }
              .content {
                  padding: 30px;
                  color: #333333;
              }
              .greeting {
                  font-size: 18px;
                  margin-bottom: 20px;
                  color: #6B46C1;
                  font-weight: bold;
              }
              .info-section {
                  background-color: #f9f9f9;
                  border-left: 4px solid #9333EA;
                  padding: 15px;
                  margin: 20px 0;
                  border-radius: 5px;
              }
              .info-section h3 {
                  margin: 0 0 15px 0;
                  color: #6B46C1;
                  font-size: 16px;
                  display: flex;
                  align-items: center;
                  gap: 8px;
              }
              .info-row {
                  display: flex;
                  justify-content: space-between;
                  padding: 8px 0;
                  border-bottom: 1px solid #eee;
              }
              .info-row:last-child {
                  border-bottom: none;
              }
              .info-label {
                  font-weight: 600;
                  color: #666;
              }
              .info-value {
                  color: #333;
                  text-align: right;
              }
              .equipos-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin: 15px 0;
                  background-color: white;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                  border-radius: 5px;
                  overflow: hidden;
              }
              .equipos-table th {
                  background-color: #6B46C1;
                  color: white;
                  padding: 12px;
                  text-align: left;
                  font-weight: 600;
              }
              .equipos-table td {
                  padding: 10px;
              }
              .total-section {
                  background: linear-gradient(135deg, #6B46C1 0%, #9333EA 100%);
                  color: white;
                  padding: 20px;
                  border-radius: 8px;
                  margin: 20px 0;
                  text-align: center;
              }
              .total-section h3 {
                  margin: 0 0 10px 0;
                  font-size: 18px;
              }
              .total-section .amount {
                  font-size: 32px;
                  font-weight: bold;
                  margin: 0;
              }
              .total-section .note {
                  font-size: 12px;
                  opacity: 0.9;
                  margin-top: 10px;
              }
              .servicios-incluidos {
                  background-color: #f0fdf4;
                  border: 1px solid #86efac;
                  border-radius: 8px;
                  padding: 15px;
                  margin: 20px 0;
              }
              .servicios-incluidos h3 {
                  color: #16a34a;
                  margin: 0 0 10px 0;
                  font-size: 16px;
              }
              .servicios-incluidos ul {
                  margin: 0;
                  padding-left: 20px;
                  color: #166534;
              }
              .servicios-incluidos li {
                  margin: 5px 0;
              }
              .alert-box {
                  background-color: #fef3c7;
                  border-left: 4px solid #f59e0b;
                  padding: 15px;
                  margin: 20px 0;
                  border-radius: 5px;
              }
              .alert-box p {
                  margin: 0;
                  color: #92400e;
                  font-size: 14px;
              }
              .contact-info {
                  background-color: #f9f9f9;
                  padding: 20px;
                  border-radius: 8px;
                  margin: 20px 0;
                  text-align: center;
              }
              .contact-info h3 {
                  color: #6B46C1;
                  margin: 0 0 15px 0;
              }
              .contact-info p {
                  margin: 5px 0;
                  color: #666;
              }
              .footer {
                  text-align: center;
                  padding: 20px;
                  font-size: 12px;
                  color: #999999;
                  background-color: #f9f9f9;
                  border-top: 1px solid #eee;
              }
              .footer a {
                  color: #6B46C1;
                  text-decoration: none;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>🎉 Suono Logística</h1>
                  <p>Solicitud de Reserva Recibida</p>
              </div>
              
              <div class="content">
                  <p class="greeting">¡Hola ${nombreCliente}!</p>
                  
                  <p>Hemos recibido exitosamente tu solicitud de reserva. Nuestro equipo revisará los detalles y se pondrá en contacto contigo dentro de las próximas <strong>24 horas</strong> para confirmar la disponibilidad y coordinar los detalles finales.</p>
                  
                  <div class="alert-box">
                      <p><strong>📋 Estado actual:</strong> Tu reserva está <strong>PENDIENTE</strong> de confirmación por nuestro equipo.</p>
                  </div>

                  <!-- Información del Evento -->
                  <div class="info-section">
                      <h3>${tipoEventoEmoji[tipoEvento] || '🎉'} Información del Evento</h3>
                      <div class="info-row">
                          <span class="info-label">Nombre del Evento:</span>
                          <span class="info-value">${nombreEvento}</span>
                      </div>
                      <div class="info-row">
                          <span class="info-label">Tipo de Evento:</span>
                          <span class="info-value">${tipoEvento.charAt(0).toUpperCase() + tipoEvento.slice(1)}</span>
                      </div>
                      <div class="info-row">
                          <span class="info-label">📅 Fecha:</span>
                          <span class="info-value">${new Date(fechaEvento).toLocaleDateString('es-CO', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}</span>
                      </div>
                      ${horaInicio ? `
                      <div class="info-row">
                          <span class="info-label">⏰ Hora de Inicio:</span>
                          <span class="info-value">${horaInicio}</span>
                      </div>
                      ` : ''}
                      ${horaFin ? `
                      <div class="info-row">
                          <span class="info-label">⏰ Hora de Finalización:</span>
                          <span class="info-value">${horaFin}</span>
                      </div>
                      ` : ''}
                      ${direccion ? `
                      <div class="info-row">
                          <span class="info-label">📍 Dirección:</span>
                          <span class="info-value">${direccion}</span>
                      </div>
                      ` : ''}
                  </div>

                  ${descripcionEvento ? `
                  <div class="info-section">
                      <h3>📝 Descripción del Evento</h3>
                      <p style="margin: 0; color: #666;">${descripcionEvento}</p>
                  </div>
                  ` : ''}

                  <!-- Información del Cliente -->
                  <div class="info-section">
                      <h3>👤 Información de Contacto</h3>
                      <div class="info-row">
                          <span class="info-label">Nombre:</span>
                          <span class="info-value">${nombreCliente}</span>
                      </div>
                      <div class="info-row">
                          <span class="info-label">Email:</span>
                          <span class="info-value">${emailCliente}</span>
                      </div>
                      ${telefonoCliente ? `
                      <div class="info-row">
                          <span class="info-label">Teléfono:</span>
                          <span class="info-value">${telefonoCliente}</span>
                      </div>
                      ` : ''}
                      ${empresaCliente ? `
                      <div class="info-row">
                          <span class="info-label">Empresa:</span>
                          <span class="info-value">${empresaCliente}</span>
                      </div>
                      ` : ''}
                  </div>

                  <!-- Equipos Seleccionados -->
                  <div class="info-section">
                      <h3>🎛️ Equipos Reservados</h3>
                      <table class="equipos-table">
                          <thead>
                              <tr>
                                  <th>Equipo</th>
                                  <th style="text-align: center;">Cantidad</th>
                                  <th style="text-align: right;">Precio/día</th>
                                  <th style="text-align: right;">Subtotal</th>
                              </tr>
                          </thead>
                          <tbody>
                              ${equiposHTML}
                          </tbody>
                      </table>
                  </div>

                  <!-- Total -->
                  <div class="total-section">
                      <h3>💰 Total de la Reserva</h3>
                      <p class="amount">${totalFormateado}</p>
                      <p class="note">*Precio por día de alquiler</p>
                  </div>

                  <!-- Servicios Incluidos -->
                  <div class="servicios-incluidos">
                      <h3>✨ Servicios Incluidos en tu Reserva</h3>
                      <ul>
                          <li>🚚 Transporte de equipos</li>
                          <li>🔧 Montaje y desmontaje profesional</li>
                          <li>👨‍🔧 Técnico especializado durante el evento</li>
                          <li>📞 Soporte técnico continuo</li>
                          <li>🛡️ Seguro de equipos</li>
                      </ul>
                  </div>

                  <div class="contact-info">
                      <h3>📞 ¿Tienes preguntas?</h3>
                      <p><strong>Email:</strong> logisticsuono@gmail.com</p>
                      <p><strong>Teléfono:</strong> +57 300 123 4567</p>
                      <p><strong>WhatsApp:</strong> +57 300 123 4567</p>
                  </div>

                  <p style="margin-top: 30px; color: #666; font-size: 14px;">
                      Gracias por confiar en Suono Logística para tu evento. Estamos comprometidos en hacer que tu experiencia sea excepcional.
                  </p>

                  <p style="color: #666; font-size: 14px;">
                      Saludos cordiales,<br>
                      <strong style="color: #6B46C1;">Equipo de Suono Logística</strong>
                  </p>
              </div>
              
              <div class="footer">
                  <p>© 2025 Suono Logística. Todos los derechos reservados.</p>
                  <p>
                      <a href="#">Política de Privacidad</a> | 
                      <a href="#">Términos y Condiciones</a> | 
                      <a href="#">Contacto</a>
                  </p>
              </div>
          </div>
      </body>
      </html>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Correo de reserva enviado a:', emailCliente);
    return true;
  } catch (error) {
    console.error('❌ Error al enviar el correo de reserva:', error);
    throw error;
  }
};
  

// Correo de restablecimiento de contraseña
const sendResetEmail = async (email, nombre, resetLink) => {
    try {
      const mailOptions = {
        from: 'Suono Logística <logisticsuono@gmail.com>',
        to: email,
        subject: 'Restablecimiento de Contraseña - Suono Logística',
        html: `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f4f4f4;
                    margin: 0;
                    padding: 0;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background-color: #ffffff;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                }
                .header {
                    background-color: #1a1a1a;
                    color: #ffffff;
                    padding: 20px;
                    text-align: center;
                    font-size: 24px;
                    font-weight: bold;
                }
                .content {
                    padding: 20px;
                    color: #333333;
                }
                .footer {
                    text-align: center;
                    padding: 15px;
                    font-size: 12px;
                    color: #777777;
                    background-color: #f4f4f4;
                    border-top: 1px solid #ddd;
                }
                .button {
                    display: inline-block;
                    padding: 12px 18px;
                    color: #ffffff;
                    background-color: #000000;
                    text-decoration: none;
                    border-radius: 5px;
                    margin-top: 20px;
                    font-weight: bold;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">Suono Logística</div>
                <div class="content">
                    <p>Hola ${nombre},</p>
                    <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en <strong>Suono Logística</strong>.</p>
                    <p>Para continuar, haz clic en el siguiente enlace:</p>
                    <a href="${resetLink}" class="button">Restablecer Contraseña</a>
                    <p>Si no solicitaste este cambio, puedes ignorar este correo. Tu contraseña actual seguirá siendo válida.</p>
                </div>
                <div class="footer">
                    © 2025 Suono Logística. Todos los derechos reservados.
                </div>
            </div>
        </body>
        </html>
        `,
      };
  
      await transporter.sendMail(mailOptions);
      console.log('✅ Correo de restablecimiento de contraseña enviado a:', email);
    } catch (error) {
      console.error('❌ Error al enviar el correo de restablecimiento:', error);
      throw new Error('Error al enviar el correo de restablecimiento');
    }
  };
  
  
// Correo de confirmación de reserva aprobada
const conReservationEmail = async (reservaData) => {
    try {
      const {
        nombreCliente,
        emailCliente,
        nombreEvento,
        tipoEvento,
        fechaEvento,
        horaInicio,
        horaFin,
        direccion,
        descripcionEvento,
        telefonoCliente,
        empresaCliente,
        equiposSeleccionados,
        total
      } = reservaData;
  
      // Generar la lista de equipos en HTML
      const equiposHTML = equiposSeleccionados.map(equipo => `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px;">${equipo.nombre}</td>
          <td style="padding: 10px; text-align: center;">${equipo.cantidad}</td>
          <td style="padding: 10px; text-align: right;">
            ${new Intl.NumberFormat('es-CO', { 
              style: 'currency', 
              currency: 'COP', 
              minimumFractionDigits: 0 
            }).format(equipo.precio)}
          </td>
          <td style="padding: 10px; text-align: right; font-weight: bold;">
            ${new Intl.NumberFormat('es-CO', { 
              style: 'currency', 
              currency: 'COP', 
              minimumFractionDigits: 0 
            }).format(equipo.precio * equipo.cantidad)}
          </td>
        </tr>
      `).join('');
  
      const totalFormateado = new Intl.NumberFormat('es-CO', { 
        style: 'currency', 
        currency: 'COP', 
        minimumFractionDigits: 0 
      }).format(total);
  
      // Mapeo de tipos de evento a emojis
      const tipoEventoEmoji = {
        'boda': '💍',
        'corporativo': '🏢',
        'cumpleanos': '🎂',
        'conferencia': '🎤',
        'concierto': '🎵',
        'graduacion': '🎓',
        'lanzamiento': '🚀',
        'otros': '🎉'
      };
  
      const mailOptions = {
        from: 'logisticsuono@gmail.com',
        to: emailCliente,
        subject: `✅ Reserva CONFIRMADA - ${nombreEvento}`,
        html: `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background-color: #f4f4f4;
                    margin: 0;
                    padding: 0;
                    line-height: 1.6;
                }
                .container {
                    max-width: 650px;
                    margin: 20px auto;
                    background-color: #ffffff;
                    border-radius: 10px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                    overflow: hidden;
                }
                .header {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: #ffffff;
                    padding: 30px 20px;
                    text-align: center;
                }
                .header h1 {
                    margin: 0;
                    font-size: 28px;
                    font-weight: bold;
                }
                .header p {
                    margin: 10px 0 0 0;
                    font-size: 14px;
                    opacity: 0.9;
                }
                .success-badge {
                    background-color: #d1fae5;
                    border: 2px solid #10b981;
                    border-radius: 50px;
                    padding: 15px 30px;
                    margin: 20px auto;
                    text-align: center;
                    max-width: 350px;
                }
                .success-badge h2 {
                    margin: 0;
                    color: #065f46;
                    font-size: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                }
                .content {
                    padding: 30px;
                    color: #333333;
                }
                .greeting {
                    font-size: 18px;
                    margin-bottom: 20px;
                    color: #059669;
                    font-weight: bold;
                }
                .info-section {
                    background-color: #f9f9f9;
                    border-left: 4px solid #10b981;
                    padding: 15px;
                    margin: 20px 0;
                    border-radius: 5px;
                }
                .info-section h3 {
                    margin: 0 0 15px 0;
                    color: #059669;
                    font-size: 16px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .info-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 8px 0;
                    border-bottom: 1px solid #eee;
                }
                .info-row:last-child {
                    border-bottom: none;
                }
                .info-label {
                    font-weight: 600;
                    color: #666;
                }
                .info-value {
                    color: #333;
                    text-align: right;
                }
                .equipos-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 15px 0;
                    background-color: white;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    border-radius: 5px;
                    overflow: hidden;
                }
                .equipos-table th {
                    background-color: #10b981;
                    color: white;
                    padding: 12px;
                    text-align: left;
                    font-weight: 600;
                }
                .equipos-table td {
                    padding: 10px;
                }
                .total-section {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                    padding: 20px;
                    border-radius: 8px;
                    margin: 20px 0;
                    text-align: center;
                }
                .total-section h3 {
                    margin: 0 0 10px 0;
                    font-size: 18px;
                }
                .total-section .amount {
                    font-size: 32px;
                    font-weight: bold;
                    margin: 0;
                }
                .total-section .note {
                    font-size: 12px;
                    opacity: 0.9;
                    margin-top: 10px;
                }
                .servicios-incluidos {
                    background-color: #f0fdf4;
                    border: 1px solid #86efac;
                    border-radius: 8px;
                    padding: 15px;
                    margin: 20px 0;
                }
                .servicios-incluidos h3 {
                    color: #16a34a;
                    margin: 0 0 10px 0;
                    font-size: 16px;
                }
                .servicios-incluidos ul {
                    margin: 0;
                    padding-left: 20px;
                    color: #166534;
                }
                .servicios-incluidos li {
                    margin: 5px 0;
                }
                .alert-box {
                    background-color: #d1fae5;
                    border-left: 4px solid #10b981;
                    padding: 15px;
                    margin: 20px 0;
                    border-radius: 5px;
                }
                .alert-box p {
                    margin: 0;
                    color: #065f46;
                    font-size: 14px;
                }
                .contact-info {
                    background-color: #f9f9f9;
                    padding: 20px;
                    border-radius: 8px;
                    margin: 20px 0;
                    text-align: center;
                }
                .contact-info h3 {
                    color: #059669;
                    margin: 0 0 15px 0;
                }
                .contact-info p {
                    margin: 5px 0;
                    color: #666;
                }
                .footer {
                    text-align: center;
                    padding: 20px;
                    font-size: 12px;
                    color: #999999;
                    background-color: #f9f9f9;
                    border-top: 1px solid #eee;
                }
                .footer a {
                    color: #059669;
                    text-decoration: none;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎉 Suono Logística</h1>
                    <p>¡Su reserva ha sido CONFIRMADA!</p>
                </div>
                
                <div class="content">
                    <div class="success-badge">
                        <h2>✅ ¡RESERVA CONFIRMADA!</h2>
                    </div>
  
                    <p class="greeting">¡Hola ${nombreCliente}!</p>
                    
                    <p>¡Excelentes noticias! Tu reserva ha sido <strong style="color: #059669;">aprobada y confirmada exitosamente</strong>. Estamos emocionados de ser parte de tu evento especial.</p>
                    
                    <div class="alert-box">
                        <p><strong>🎊 Estado actual:</strong> Tu reserva está <strong>CONFIRMADA Y ACTIVA</strong>. ¡Todo listo para tu evento!</p>
                    </div>
  
                    <!-- Información del Evento -->
                    <div class="info-section">
                        <h3>${tipoEventoEmoji[tipoEvento] || '🎉'} Información del Evento</h3>
                        <div class="info-row">
                            <span class="info-label">Nombre del Evento:</span>
                            <span class="info-value">${nombreEvento}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Tipo de Evento:</span>
                            <span class="info-value">${tipoEvento.charAt(0).toUpperCase() + tipoEvento.slice(1)}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">📅 Fecha:</span>
                            <span class="info-value">${new Date(fechaEvento).toLocaleDateString('es-CO', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}</span>
                        </div>
                        ${horaInicio ? `
                        <div class="info-row">
                            <span class="info-label">⏰ Hora de Inicio:</span>
                            <span class="info-value">${horaInicio}</span>
                        </div>
                        ` : ''}
                        ${horaFin ? `
                        <div class="info-row">
                            <span class="info-label">⏰ Hora de Finalización:</span>
                            <span class="info-value">${horaFin}</span>
                        </div>
                        ` : ''}
                        ${direccion ? `
                        <div class="info-row">
                            <span class="info-label">📍 Dirección:</span>
                            <span class="info-value">${direccion}</span>
                        </div>
                        ` : ''}
                    </div>
  
                    ${descripcionEvento ? `
                    <div class="info-section">
                        <h3>📝 Descripción del Evento</h3>
                        <p style="margin: 0; color: #666;">${descripcionEvento}</p>
                    </div>
                    ` : ''}
  
                    <!-- Información del Cliente -->
                    <div class="info-section">
                        <h3>👤 Información de Contacto</h3>
                        <div class="info-row">
                            <span class="info-label">Nombre:</span>
                            <span class="info-value">${nombreCliente}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Email:</span>
                            <span class="info-value">${emailCliente}</span>
                        </div>
                        ${telefonoCliente ? `
                        <div class="info-row">
                            <span class="info-label">Teléfono:</span>
                            <span class="info-value">${telefonoCliente}</span>
                        </div>
                        ` : ''}
                        ${empresaCliente ? `
                        <div class="info-row">
                            <span class="info-label">Empresa:</span>
                            <span class="info-value">${empresaCliente}</span>
                        </div>
                        ` : ''}
                    </div>
  
                    <!-- Equipos Seleccionados -->
                    <div class="info-section">
                        <h3>🎛️ Equipos Confirmados</h3>
                        <table class="equipos-table">
                            <thead>
                                <tr>
                                    <th>Equipo</th>
                                    <th style="text-align: center;">Cantidad</th>
                                    <th style="text-align: right;">Precio/día</th>
                                    <th style="text-align: right;">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${equiposHTML}
                            </tbody>
                        </table>
                    </div>
  
                    <!-- Total -->
                    <div class="total-section">
                        <h3>💰 Total Confirmado</h3>
                        <p class="amount">${totalFormateado}</p>
                        <p class="note">*Precio por día de alquiler - Reserva confirmada</p>
                    </div>
  
                    <!-- Servicios Incluidos -->
                    <div class="servicios-incluidos">
                        <h3>✨ Servicios Incluidos en tu Reserva</h3>
                        <ul>
                            <li>🚚 Transporte de equipos</li>
                            <li>🔧 Montaje y desmontaje profesional</li>
                            <li>👨‍🔧 Técnico especializado durante el evento</li>
                            <li>📞 Soporte técnico continuo</li>
                            <li>🛡️ Seguro de equipos</li>
                        </ul>
                    </div>
  
                    <div class="contact-info">
                        <h3>📞 Estamos aquí para ti</h3>
                        <p><strong>Email:</strong> logisticsuono@gmail.com</p>
                        <p><strong>Teléfono:</strong> +57 300 123 4567</p>
                        <p><strong>WhatsApp:</strong> +57 300 123 4567</p>
                    </div>
  
                    <p style="margin-top: 30px; color: #666; font-size: 14px;">
                        ¡Estamos emocionados de trabajar contigo! Nuestro equipo se pondrá en contacto muy pronto para coordinar los últimos detalles y garantizar que tu evento sea un éxito total.
                    </p>
  
                    <p style="color: #666; font-size: 14px;">
                        Saludos cordiales,<br>
                        <strong style="color: #059669;">Equipo de Suono Logística</strong>
                    </p>
                </div>
                
                <div class="footer">
                    <p>© 2025 Suono Logística. Todos los derechos reservados.</p>
                    <p>
                        <a href="#">Política de Privacidad</a> | 
                        <a href="#">Términos y Condiciones</a> | 
                        <a href="#">Contacto</a>
                    </p>
                </div>
            </div>
        </body>
        </html>
        `,
      };
  
      await transporter.sendMail(mailOptions);
      console.log('✅ Correo de confirmación enviado a:', emailCliente);
      return true;
    } catch (error) {
      console.error('❌ Error al enviar el correo de confirmación:', error);
      throw error;
    }
  };
  
// Correo de rechazo de reserva
const sendRejectionEmail = async (reservaData) => {
    try {
      const {
        nombreCliente,
        emailCliente,
        nombreEvento,
        tipoEvento,
        fechaEvento,
        horaInicio,
        horaFin,
        direccion,
        descripcionEvento,
        telefonoCliente,
        empresaCliente,
        equiposSeleccionados,
        total
      } = reservaData;
  
      // Generar la lista de equipos en HTML
      const equiposHTML = equiposSeleccionados.map(equipo => `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px;">${equipo.nombre}</td>
          <td style="padding: 10px; text-align: center;">${equipo.cantidad}</td>
          <td style="padding: 10px; text-align: right;">
            ${new Intl.NumberFormat('es-CO', { 
              style: 'currency', 
              currency: 'COP', 
              minimumFractionDigits: 0 
            }).format(equipo.precio)}
          </td>
        </tr>
      `).join('');
  
      // Mapeo de tipos de evento a emojis
      const tipoEventoEmoji = {
        'boda': '💍',
        'corporativo': '🏢',
        'cumpleanos': '🎂',
        'conferencia': '🎤',
        'concierto': '🎵',
        'graduacion': '🎓',
        'lanzamiento': '🚀',
        'otros': '🎉'
      };
  
      const mailOptions = {
        from: 'logisticsuono@gmail.com',
        to: emailCliente,
        subject: `❌ Actualización de Reserva - ${nombreEvento}`,
        html: `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background-color: #f4f4f4;
                    margin: 0;
                    padding: 0;
                    line-height: 1.6;
                }
                .container {
                    max-width: 650px;
                    margin: 20px auto;
                    background-color: #ffffff;
                    border-radius: 10px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                    overflow: hidden;
                }
                .header {
                    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
                    color: #ffffff;
                    padding: 30px 20px;
                    text-align: center;
                }
                .header h1 {
                    margin: 0;
                    font-size: 28px;
                    font-weight: bold;
                }
                .header p {
                    margin: 10px 0 0 0;
                    font-size: 14px;
                    opacity: 0.9;
                }
                .alert-badge {
                    background-color: #fee2e2;
                    border: 2px solid #ef4444;
                    border-radius: 50px;
                    padding: 15px 30px;
                    margin: 20px auto;
                    text-align: center;
                    max-width: 350px;
                }
                .alert-badge h2 {
                    margin: 0;
                    color: #991b1b;
                    font-size: 22px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                }
                .content {
                    padding: 30px;
                    color: #333333;
                }
                .greeting {
                    font-size: 18px;
                    margin-bottom: 20px;
                    color: #dc2626;
                    font-weight: bold;
                }
                .info-section {
                    background-color: #f9f9f9;
                    border-left: 4px solid #ef4444;
                    padding: 15px;
                    margin: 20px 0;
                    border-radius: 5px;
                }
                .info-section h3 {
                    margin: 0 0 15px 0;
                    color: #dc2626;
                    font-size: 16px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .info-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 8px 0;
                    border-bottom: 1px solid #eee;
                }
                .info-row:last-child {
                    border-bottom: none;
                }
                .info-label {
                    font-weight: 600;
                    color: #666;
                }
                .info-value {
                    color: #333;
                    text-align: right;
                }
                .equipos-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 15px 0;
                    background-color: white;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    border-radius: 5px;
                    overflow: hidden;
                }
                .equipos-table th {
                    background-color: #ef4444;
                    color: white;
                    padding: 12px;
                    text-align: left;
                    font-weight: 600;
                }
                .equipos-table td {
                    padding: 10px;
                }
                .reasons-box {
                    background-color: #fef3c7;
                    border-left: 4px solid #f59e0b;
                    padding: 15px;
                    margin: 20px 0;
                    border-radius: 5px;
                }
                .reasons-box p {
                    margin: 0;
                    color: #78350f;
                    font-size: 14px;
                }
                .alternatives-box {
                    background-color: #dbeafe;
                    border: 1px solid #60a5fa;
                    border-radius: 8px;
                    padding: 15px;
                    margin: 20px 0;
                }
                .alternatives-box h3 {
                    color: #1e40af;
                    margin: 0 0 10px 0;
                    font-size: 16px;
                }
                .alternatives-box ul {
                    margin: 0;
                    padding-left: 20px;
                    color: #1e3a8a;
                }
                .alternatives-box li {
                    margin: 5px 0;
                }
                .contact-info {
                    background-color: #f9f9f9;
                    padding: 20px;
                    border-radius: 8px;
                    margin: 20px 0;
                    text-align: center;
                }
                .contact-info h3 {
                    color: #dc2626;
                    margin: 0 0 15px 0;
                }
                .contact-info p {
                    margin: 5px 0;
                    color: #666;
                }
                .footer {
                    text-align: center;
                    padding: 20px;
                    font-size: 12px;
                    color: #999999;
                    background-color: #f9f9f9;
                    border-top: 1px solid #eee;
                }
                .footer a {
                    color: #dc2626;
                    text-decoration: none;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎉 Suono Logística</h1>
                    <p>Actualización sobre tu Solicitud de Reserva</p>
                </div>
                
                <div class="content">
                    <div class="alert-badge">
                        <h2>⚠️ Reserva No Aprobada</h2>
                    </div>
  
                    <p class="greeting">Hola ${nombreCliente},</p>
                    
                    <p>Agradecemos sinceramente tu interés en Suono Logística. Lamentamos informarte que, después de revisar tu solicitud, <strong>no hemos podido aprobar la reserva</strong> en este momento.</p>
                    
                    <div class="reasons-box">
                        <p><strong>ℹ️ Información:</strong> Esta decisión puede deberse a disponibilidad limitada de equipos, conflictos de agenda, o requisitos específicos del evento. Entendemos que esta noticia puede ser decepcionante.</p>
                    </div>
  
                    <!-- Información del Evento -->
                    <div class="info-section">
                        <h3>${tipoEventoEmoji[tipoEvento] || '🎉'} Información del Evento Solicitado</h3>
                        <div class="info-row">
                            <span class="info-label">Nombre del Evento:</span>
                            <span class="info-value">${nombreEvento}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Tipo de Evento:</span>
                            <span class="info-value">${tipoEvento.charAt(0).toUpperCase() + tipoEvento.slice(1)}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">📅 Fecha Solicitada:</span>
                            <span class="info-value">${new Date(fechaEvento).toLocaleDateString('es-CO', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}</span>
                        </div>
                        ${horaInicio ? `
                        <div class="info-row">
                            <span class="info-label">⏰ Hora Solicitada:</span>
                            <span class="info-value">${horaInicio}</span>
                        </div>
                        ` : ''}
                        ${direccion ? `
                        <div class="info-row">
                            <span class="info-label">📍 Dirección:</span>
                            <span class="info-value">${direccion}</span>
                        </div>
                        ` : ''}
                    </div>
  
                    <!-- Equipos Solicitados -->
                    <div class="info-section">
                        <h3>🎛️ Equipos Solicitados</h3>
                        <table class="equipos-table">
                            <thead>
                                <tr>
                                    <th>Equipo</th>
                                    <th style="text-align: center;">Cantidad</th>
                                    <th style="text-align: right;">Precio/día</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${equiposHTML}
                            </tbody>
                        </table>
                    </div>
  
                    <!-- Alternativas -->
                    <div class="alternatives-box">
                        <h3>💡 ¿Qué puedes hacer ahora?</h3>
                        <ul>
                            <li>📅 <strong>Fechas alternativas:</strong> Podemos ayudarte a encontrar otras fechas disponibles</li>
                            <li>🎛️ <strong>Equipos alternativos:</strong> Tenemos otros equipos que podrían ajustarse a tus necesidades</li>
                            <li>💬 <strong>Asesoría personalizada:</strong> Nuestro equipo puede ofrecerte opciones personalizadas</li>
                            <li>🔄 <strong>Nueva solicitud:</strong> Puedes realizar una nueva solicitud con diferentes especificaciones</li>
                        </ul>
                    </div>
  
                    <div class="contact-info">
                        <h3>📞 Estamos aquí para ayudarte</h3>
                        <p>No dudes en contactarnos para explorar otras opciones</p>
                        <p><strong>Email:</strong> logisticsuono@gmail.com</p>
                        <p><strong>Teléfono:</strong> +57 300 123 4567</p>
                        <p><strong>WhatsApp:</strong> +57 300 123 4567</p>
                    </div>
  
                    <p style="margin-top: 30px; color: #666; font-size: 14px;">
                        Lamentamos no poder atender tu solicitud inicial, pero estamos comprometidos en ayudarte a encontrar la mejor solución para tu evento. Tu satisfacción es nuestra prioridad.
                    </p>
  
                    <p style="color: #666; font-size: 14px;">
                        Saludos cordiales,<br>
                        <strong style="color: #dc2626;">Equipo de Suono Logística</strong>
                    </p>
                </div>
                
                <div class="footer">
                    <p>© 2025 Suono Logística. Todos los derechos reservados.</p>
                    <p>
                        <a href="#">Política de Privacidad</a> | 
                        <a href="#">Términos y Condiciones</a> | 
                        <a href="#">Contacto</a>
                    </p>
                </div>
            </div>
        </body>
        </html>
        `,
      };
  
      await transporter.sendMail(mailOptions);
      console.log('✅ Correo de rechazo enviado a:', emailCliente);
      return true;
    } catch (error) {
      console.error('❌ Error al enviar el correo de rechazo:', error);
      throw error;
    }
  };
  

    // Correo con la respuesta del admin a una PQRS
    const sendPQRResponseEmail = async (email, nombre, tipoPQRS, respuesta, linkEncuesta = null) => {
        try {
            const mailOptions = {
                from: 'Suono Logística <logisticsuono@gmail.com>',
                to: email,
                subject: `🔔 Respuesta a tu ${tipoPQRS || 'PQRS'} - Suono Logística`,
                html: `
                <!DOCTYPE html>
                <html lang="es">
                <head>
                    <meta charset="UTF-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background:#f6f6f6; margin:0; padding:20px }
                        .card { max-width: 700px; margin: 0 auto; background:#fff; border-radius:12px; padding:24px; box-shadow:0 6px 20px rgba(0,0,0,0.08) }
                        .header { background:#111827; color:#fff; padding:18px; border-radius:8px; text-align:center; }
                        .content { color:#111827; padding:16px; line-height:1.6 }
                        .respuesta { background:#f3f4f6; border-left:4px solid #6b21a8; padding:12px; border-radius:6px; }
                        .encuesta-section { background:#f0f9ff; border-left:4px solid #0284c7; padding:16px; border-radius:6px; margin-top:20px }
                        .encuesta-section h3 { color:#0284c7; margin-top:0 }
                        .btn-encuesta { display:inline-block; background:#0284c7; color:#fff; padding:12px 24px; border-radius:6px; text-decoration:none; font-weight:bold; margin-top:12px }
                        .btn-encuesta:hover { background:#0369a1 }
                        .footer { font-size:12px; color:#6b7280; text-align:center; margin-top:18px }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <div class="header"><h2>Suono Logística</h2></div>
                        <div class="content">
                            <p>Hola <strong>${nombre}</strong>,</p>
                            <p>Hemos respondido tu ${tipoPQRS || 'PQRS'}. A continuación encontrarás la respuesta de nuestro equipo:</p>
                            <div class="respuesta">
                                <p>${respuesta}</p>
                            </div>
                            <p>Si necesitas más información o quieres ampliar la respuesta, responde a este correo o ingresa a tu cuenta en nuestra plataforma.</p>
                            
                            ${linkEncuesta ? `
                            <div class="encuesta-section">
                                <h3>📋 Tu opinión nos importa</h3>
                                <p>Para ayudarnos a mejorar nuestro servicio, nos gustaría conocer tu experiencia. Por favor, dedica un minuto para completar nuestra breve encuesta de satisfacción.</p>
                                <a href="${linkEncuesta}" class="btn-encuesta" target="_blank">Completar Encuesta</a>
                            </div>
                            ` : ''}
                            
                            <p class="footer">Saludos cordiales,<br/>El equipo de Suono Logística</p>
                        </div>
                    </div>
                </body>
                </html>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log('✅ Correo de respuesta de PQRS enviado a:', email);
            return true;
        } catch (err) {
            console.error('❌ Error al enviar correo de respuesta PQRS:', err);
            throw err;
        }
    };


module.exports = {
  sendPQRSEmail,
    sendPQRResponseEmail,
  sendReservationEmail,
  sendResetEmail,
  conReservationEmail,
  sendRejectionEmail,
  sendRegistrationEmail
};
