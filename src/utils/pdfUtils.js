import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { format } from 'date-fns';
import QRCode from 'qrcode';

export const generatePrescriptionPDF = async (patient, prescription, clinicSettings) => {
  const container = document.createElement('div');
  container.id = 'pdf-container';
  container.style.width = '210mm';
  container.style.position = 'fixed';
  container.style.top = '-10000px';
  container.style.left = '-10000px';
  container.style.padding = '20mm';
  container.style.backgroundColor = 'white';
  container.style.fontFamily = "'Inter', sans-serif";
  container.style.color = '#1e293b';

  const qrCodeDataUrl = await QRCode.toDataURL(`ELITEVISION-${prescription.id}`);

  container.innerHTML = `
    <div style="border: 2px solid #0ea5e9; padding: 15px; height: 100%; box-sizing: border-box; position: relative; overflow: hidden; background-color: white;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 30px; margin-bottom: 40px;">
        <div style="display: flex; gap: 20px; align-items: center;">
          ${clinicSettings.logo ? `<img src="${clinicSettings.logo}" style="width: 80px; height: 80px; object-fit: contain;" />` : `<div style="width: 80px; height: 80px; background-color: #0ea5e9; border-radius: 20px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 40px;">E</div>`}
          <div>
            <h1 style="color: #0ea5e9; font-size: 36px; font-weight: 900; margin: 0; letter-spacing: -1px;">${clinicSettings.clinicName}</h1>
            <p style="color: #64748b; font-size: 15px; font-weight: 500; margin: 5px 0 0 0;">${clinicSettings.address}</p>
            <p style="color: #64748b; font-size: 14px; margin: 2px 0 0 0;">Phone: ${clinicSettings.phone || 'N/A'}</p>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 20px; display: inline-block; border: 1px solid #e2e8f0;">
             <p style="font-size: 11px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin: 0; letter-spacing: 1px;">Date of Issue</p>
             <p style="font-size: 18px; font-weight: 800; color: #1e293b; margin: 4px 0 0 0;">${format(new Date(prescription.date), 'dd MMM yyyy')}</p>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 40px; display: flex; gap: 60px;">
         <div style="flex: 1;">
            <p style="font-size: 11px; font-weight: 900; color: #0ea5e9; text-transform: uppercase; margin: 0 0 10px 0; letter-spacing: 1px;">Patient Particulars</p>
            <h2 style="font-size: 28px; font-weight: 800; color: #0f172a; margin: 0;">${patient.name}</h2>
            <p style="font-size: 16px; color: #64748b; font-weight: 500; margin: 8px 0 0 0;">${patient.age} Years • ${patient.gender}</p>
            <p style="font-size: 14px; color: #64748b; margin: 4px 0 0 0;">Contact: ${patient.phone}</p>
         </div>
         <div style="width: 200px; text-align: right;">
            <p style="font-size: 11px; font-weight: 900; color: #94a3b8; text-transform: uppercase; margin: 0 0 10px 0; letter-spacing: 1px;">Reference Number</p>
            <p style="font-size: 18px; font-weight: 800; color: #1e293b; margin: 0;">#EV-${prescription.id.toString().padStart(6, '0')}</p>
         </div>
      </div>

      <p style="font-size: 11px; font-weight: 900; color: #0ea5e9; text-transform: uppercase; margin: 0 0 10px 0; letter-spacing: 1px;">Clinical Refraction (Distance)</p>
      <table style="width: 100%; border-collapse: separate; border-spacing: 0; margin-bottom: 30px; border-radius: 12px; overflow: hidden; border: 1.5px solid #0f172a;">
        <thead>
          <tr style="background-color: #f8fafc; color: #0f172a; border-bottom: 1.5px solid #0f172a;">
            <th style="padding: 10px 15px; text-align: left; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; border-right: 1.5px solid #0f172a;">Distance</th>
            <th style="padding: 10px; text-align: center; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; border-right: 1.5px solid #0f172a;">SPH</th>
            <th style="padding: 10px; text-align: center; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; border-right: 1.5px solid #0f172a;">CYL</th>
            <th style="padding: 10px; text-align: center; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; border-right: 1.5px solid #0f172a;">AXIS</th>
            <th style="padding: 10px; text-align: center; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a;">V.A.</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 12px 15px; font-weight: 900; font-size: 12px; color: #0f172a; border-right: 1.5px solid #0f172a; border-bottom: 1px solid #e2e8f0;">RE (OD)</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0ea5e9; border-right: 1.5px solid #0f172a; border-bottom: 1px solid #e2e8f0;">${prescription.rightEye.dist.sph || '0.00'}</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-right: 1.5px solid #0f172a; border-bottom: 1px solid #e2e8f0;">${prescription.rightEye.dist.cyl || '0.00'}</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-right: 1.5px solid #0f172a; border-bottom: 1px solid #e2e8f0;">${prescription.rightEye.dist.axis || '0'}°</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-bottom: 1px solid #e2e8f0;">${prescription.rightEye.dist.va || '--'}</td>
          </tr>
          <tr>
            <td style="padding: 12px 15px; font-weight: 900; font-size: 12px; color: #0f172a; border-right: 1.5px solid #0f172a;">LE (OS)</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0ea5e9; border-right: 1.5px solid #0f172a;">${prescription.leftEye.dist.sph || '0.00'}</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-right: 1.5px solid #0f172a;">${prescription.leftEye.dist.cyl || '0.00'}</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-right: 1.5px solid #0f172a;">${prescription.leftEye.dist.axis || '0'}°</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a;">${prescription.leftEye.dist.va || '--'}</td>
          </tr>
        </tbody>
      </table>

      <p style="font-size: 11px; font-weight: 900; color: #0ea5e9; text-transform: uppercase; margin: 0 0 10px 0; letter-spacing: 1px;">Clinical Refraction (Near)</p>
      <table style="width: 100%; border-collapse: separate; border-spacing: 0; margin-bottom: 30px; border-radius: 12px; overflow: hidden; border: 1.5px solid #0f172a;">
        <thead>
          <tr style="background-color: #f8fafc; color: #0f172a; border-bottom: 1.5px solid #0f172a;">
            <th style="padding: 10px 15px; text-align: left; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; border-right: 1.5px solid #0f172a;">Near</th>
            <th style="padding: 10px; text-align: center; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; border-right: 1.5px solid #0f172a;">SPH</th>
            <th style="padding: 10px; text-align: center; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; border-right: 1.5px solid #0f172a;">CYL</th>
            <th style="padding: 10px; text-align: center; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; border-right: 1.5px solid #0f172a;">AXIS</th>
            <th style="padding: 10px; text-align: center; font-size: 10px; font-weight: 900; text-transform: uppercase; border-bottom: 1.5px solid #0f172a;">V.A.</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 12px 15px; font-weight: 900; font-size: 12px; color: #0f172a; border-right: 1.5px solid #0f172a; border-bottom: 1px solid #e2e8f0;">RE (OD)</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0ea5e9; border-right: 1.5px solid #0f172a; border-bottom: 1px solid #e2e8f0;">${prescription.rightEye.near?.sph || '0.00'}</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-right: 1.5px solid #0f172a; border-bottom: 1px solid #e2e8f0;">${prescription.rightEye.near?.cyl || '0.00'}</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-right: 1.5px solid #0f172a; border-bottom: 1px solid #e2e8f0;">${prescription.rightEye.near?.axis || '0'}°</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-bottom: 1px solid #e2e8f0;">${prescription.rightEye.near?.va || '--'}</td>
          </tr>
          <tr>
            <td style="padding: 12px 15px; font-weight: 900; font-size: 12px; color: #0f172a; border-right: 1.5px solid #0f172a;">LE (OS)</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0ea5e9; border-right: 1.5px solid #0f172a;">${prescription.leftEye.near?.sph || '0.00'}</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-right: 1.5px solid #0f172a;">${prescription.leftEye.near?.cyl || '0.00'}</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a; border-right: 1.5px solid #0f172a;">${prescription.leftEye.near?.axis || '0'}°</td>
            <td style="padding: 12px; text-align: center; font-size: 13px; font-weight: 800; color: #0f172a;">${prescription.leftEye.near?.va || '--'}</td>
          </tr>
        </tbody>
      </table>

      <div style="display: flex; gap: 40px; margin-bottom: 40px;">
         <div style="flex: 1.5; background-color: #f1f5f9; padding: 20px; border-radius: 16px; border: 1px solid #e2e8f0;">
            <p style="font-size: 10px; font-weight: 900; color: #94a3b8; text-transform: uppercase; margin: 0 0 12px 0; letter-spacing: 1px;">Parameters</p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
               <div>
                  <p style="font-size: 11px; color: #64748b; font-weight: 600; margin: 0;">Lens Type</p>
                  <p style="font-size: 14px; font-weight: 800; color: #0f172a; margin: 2px 0 0 0;">${prescription.lensType}</p>
               </div>
               <div>
                  <p style="font-size: 11px; color: #64748b; font-weight: 600; margin: 0;">PD (mm)</p>
                  <p style="font-size: 14px; font-weight: 800; color: #0f172a; margin: 2px 0 0 0;">${prescription.pd ? prescription.pd + ' mm' : '--'}</p>
               </div>
               <div>
                  <p style="font-size: 11px; color: #64748b; font-weight: 600; margin: 0;">ADD Power</p>
                  <p style="font-size: 14px; font-weight: 800; color: #0ea5e9; margin: 2px 0 0 0;">${prescription.add || '--'}</p>
               </div>
            </div>
         </div>
         <div style="flex: 1;">
            <p style="font-size: 10px; font-weight: 900; color: #94a3b8; text-transform: uppercase; margin: 0 0 10px 0; letter-spacing: 1px;">Notes</p>
            <p style="font-size: 13px; line-height: 1.6; color: #334155; margin: 0; font-weight: 500;">${prescription.notes || 'No remarks.'}</p>
         </div>
      </div>

      <div style="margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 15px;">
         <div style="text-align: center;">
            <img src="${qrCodeDataUrl}" style="width: 90px; height: 90px; margin-bottom: 10px; border: 1px solid #e2e8f0; padding: 4px; border-radius: 12px;" />
            <p style="font-size: 9px; font-weight: 800; color: #94a3b8; letter-spacing: 1px;">VERIFY RECORD</p>
         </div>
         <div style="text-align: center;">
            ${clinicSettings.signature ? `<img src="${clinicSettings.signature}" style="max-width: 160px; max-height: 70px; margin-bottom: 8px;" />` : `<div style="height: 50px;"></div>`}
            <div style="width: 220px; border-bottom: 2px solid #0f172a; margin-bottom: 10px;"></div>
            <p style="font-size: 12px; font-weight: 800; color: #0f172a; letter-spacing: 1px;">AUTHORIZED SIGNATURE</p>
         </div>
      </div>

      <div style="text-align: center; margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 15px;">
         <p style="font-size: 10px; color: #94a3b8; font-weight: 600; margin: 0;">Generated via EliteVision PWA • Secure Clinical Record</p>
      </div>

      <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); opacity: 0.015; font-size: 130px; font-weight: 900; color: #0ea5e9; pointer-events: none; white-space: nowrap; z-index: -1;">
         ELITE VISION
      </div>
    </div>
  `;

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (clonedDoc) => {
         clonedDoc.getElementById('pdf-container').style.position = 'static';
      }
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.85);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${patient.name.replace(/\s+/g, '_')}_${format(new Date(prescription.date), 'yyyy-MM-dd')}.pdf`);
  } catch (err) {
    console.error('PDF Error:', err);
  } finally {
    document.body.removeChild(container);
  }
};
