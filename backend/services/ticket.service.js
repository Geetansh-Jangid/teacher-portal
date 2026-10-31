import qrcode from "qrcode";
import { createCanvas, Image, registerFont } from "canvas";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import Student from "../models/student.model.js";
import resendSendEmail from "../utils/ticket/resendSendMail.js";


// ES Module __dirname setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// CONSTANTS

const WIDTH = 866;
const HEIGHT = 1636;

// GENERATE QR CODE

export async function generateQRCode(data) {
  return await qrcode.toBuffer(data, {
    type: "png",
    errorCorrectionLevel: "H",
    margin: 0,
    version: 10,
    color: {
      dark: "#ffffff",
      light: "#00000000"
    }
  });
}


// PROCESS STUDENT TICKET

export const processStudentTicket = async (mId, adminId) => {

  try {

    // 1. FIND STUDENT

    const student = await Student.findById(mId);

    if (!student) {
      throw new Error("Student not found");
    }


    // 2. CHANGE STATUS
    // QUEUED → PROCESSING

    const processingResult = await Student.updateOne(
      {
        _id: mId,
        ticketStatus: "QUEUED"
      },
      {
        $set: {
          ticketStatus: "PROCESSING"
        }
      }
    );

    if (processingResult.modifiedCount !== 1) {
      throw new Error(
        `Invalid ticket state for student ${mId}`
      );
    }


    // 3. GENERATE QR CODE

    const qrPayload = JSON.stringify({
      mId: student._id.toString(),
    });

    const qrBuffer = await generateQRCode(qrPayload);


    // 4. FILE PATHS

    const ticketPath = path.join(
      __dirname,
      "../assets/ticket.png"
    );

    const fontPath1 = path.join(
      __dirname,
      "../assets/fonts/Merienda/Merienda-regular.ttf"
    );

    const fontPath2 = path.join(
      __dirname,
      "../assets/fonts/Bebas_Neue/BebasNeue-Regular.ttf"
    );

const emailerPath = path.join(
  __dirname,
  "../assets/emailer.png"
);

const emailerBuffer = await fs.readFile(emailerPath);


    // Make sure required files exist
    await fs.access(ticketPath);
    await fs.access(fontPath1);
    await fs.access(fontPath2);


    // 5. REGISTER FONTS

    registerFont(fontPath1, {
      family: "Merienda"
    });

    registerFont(fontPath2, {
      family: "Bebas Neue"
    });


    // 6. LOAD BACKGROUND IMAGE

    const bgBuffer = await fs.readFile(ticketPath);

    const bgImage = new Image();

    bgImage.src = bgBuffer;


    // 7. CREATE CANVAS

    const canvas = createCanvas(
      WIDTH,
      HEIGHT
    );

    const ctx = canvas.getContext("2d");


    // Draw background
    ctx.drawImage(
      bgImage,
      0,
      0,
      WIDTH,
      HEIGHT
    );


    // 8. QR CODE

    const qrWidth = 546;
    const qrHegiht = 546;

    const qrX = 160;

    const qrY = 290;


    const resizedQr = await sharp(qrBuffer)
      .resize(qrWidth, qrHegiht)
      .toBuffer();


    const qrImage = new Image();

    qrImage.src = resizedQr;


    ctx.drawImage(
      qrImage,
      qrX,
      qrY,
      qrWidth,
      qrHegiht
    );


// 9. TEXT SECTION

const textX = 225;

ctx.fillStyle = "#EE2525";
ctx.textAlign = "left";
ctx.textBaseline = "alphabetic";


// ==========================================
// AUTO FONT SIZE
// ==========================================

const fitFontSize = (
  text,
  fontFamily,
  maxWidth,
  maxSize,
  minSize = 30,
  step = 1
) => {

  let size = maxSize;

  ctx.font = `${size}px ${fontFamily}`;

  while (
    ctx.measureText(text).width > maxWidth &&
    size > minSize
  ) {

    size -= step;

    ctx.font = `${size}px ${fontFamily}`;
  }

  return size;
};


// ==========================================
// TEXT WIDTH
// ==========================================

// 100px space on the right
const rightMargin = 100;

const maxTextWidth =
  WIDTH - textX - rightMargin;


// ==========================================
// NAME
// ==========================================

const nameText =
  student.name.toUpperCase();

const nameFont =
  "Bebas Neue";

const nameSize = fitFontSize(
  nameText,
  nameFont,
  maxTextWidth,
  80,
  40,
  1
);

ctx.font =
  `${nameSize}px ${nameFont}`;

ctx.fillText(
  nameText,
  textX,
  1364
);


// ==========================================
// BRANCH + YEAR
// ==========================================

const yearText =
  student.Year === 1 ? "1ST YEAR" :
  student.Year === 2 ? "2ND YEAR" :
  student.Year === 3 ? "3RD YEAR" :
  `${student.Year}TH YEAR`;

const branchText =
  String(student.branch || "").toUpperCase();

const branchYearText =
  `${branchText}, ${yearText}`;

const branchYearFont =
  "Bebas Neue";

const branchYearSize = fitFontSize(
  branchYearText,
  branchYearFont,
  maxTextWidth,
  80,
  40,
  1
);

ctx.font =
  `${branchYearSize}px ${branchYearFont}`;

ctx.fillText(
  branchYearText,
  textX ,
  1434
);


    // 10. FINAL TICKET IMAGE

    const finalBuffer =
      canvas.toBuffer("image/png");


    // 11. EMAIL

    const emailSubject =
      "🎟️ Your Entry Pass for Halloween '26 | JECRC";


const emailBody = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>Moonlight Mysteries '26 – Entry Pass</title>
<style>
  @media only screen and (max-width: 620px) {
    .container { width: 100% !important; }
    .px { padding-left: 20px !important; padding-right: 20px !important; }
    .h1 { font-size: 22px !important; }
  }
</style>
</head>
<body style="margin:0; padding:0; background-color:#0d0b0a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0d0b0a" style="background-color:#0d0b0a;">
  <tr>
    <td align="center" style="padding:28px 12px;">

      <!-- Card -->
      <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#17120e" style="width:600px; max-width:600px; background-color:#17120e; border-radius:14px; overflow:hidden; border:1px solid #2e231a;">

        <!-- Banner -->
        <tr>
          <td style="padding:0; line-height:0; font-size:0;">
            <img   src="cid:emailer" width="600" alt="Moonlight Mysteries – Ghost Want More Souls" style="display:block; width:100%; max-width:600px; height:auto; border:0;">
          </td>
        </tr>
        <!-- Orange rule under banner -->
        <tr><td height="4" bgcolor="#f37021" style="height:4px; line-height:4px; font-size:0; background-color:#f37021;">&nbsp;</td></tr>

        <!-- Greeting -->
        <tr>
          <td class="px" style="padding:34px 36px 8px 36px; font-family:Arial, Helvetica, sans-serif;">
            <h1 class="h1" style="margin:0 0 14px 0; font-size:26px; line-height:1.3; color:#f5ece1; font-weight:bold;">Greetings from Student Council, JECRC</h1>
            <p style="margin:0; font-size:16px; line-height:1.7; color:#b8aa99;">Thank you for registering for <strong style="color:#f37021;">Moonlight Mysteries '26!</strong> Your official entry pass is attached to this email. Please present it at the event entrance for scanning.</p>
          </td>
        </tr>

        <!-- Event details -->
        <tr>
          <td class="px" style="padding:24px 36px 0 36px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#211912" style="background-color:#211912; border:1px solid #3a2c20; border-radius:12px; font-family:Arial, Helvetica, sans-serif;">
              <tr>
                <td style="padding:16px 20px; border-bottom:1px solid #3a2c20;">
                  <div style="font-size:12px; letter-spacing:1.5px; color:#f37021; font-weight:bold; text-transform:uppercase;">Date</div>
                  <div style="font-size:17px; color:#f5ece1; font-weight:bold; padding-top:6px;">Saturday, 31st October 2026</div>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 20px; border-bottom:1px solid #3a2c20;">
                  <div style="font-size:12px; letter-spacing:1.5px; color:#f37021; font-weight:bold; text-transform:uppercase;">Venue</div>
                  <div style="font-size:17px; color:#f5ece1; font-weight:bold; padding-top:6px;">GH Lawn, JECRC</div>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 20px;">
                  <div style="font-size:12px; letter-spacing:1.5px; color:#f37021; font-weight:bold; text-transform:uppercase;">Time</div>
                  <div style="font-size:17px; color:#f5ece1; font-weight:bold; padding-top:6px;">5:30 PM onwards</div>
                  <div style="font-size:13px; color:#a89a8a; padding-top:4px;">Entry closes at 6:30 PM sharp</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Important information -->
        <tr>
          <td class="px" style="padding:24px 36px 0 36px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#2a1a0e" style="background-color:#2a1a0e; border:1px solid #7a3d12; border-left:4px solid #f37021; border-radius:12px; font-family:Arial, Helvetica, sans-serif;">
              <tr>
                <td style="padding:20px 22px 8px 22px;">
                  <div style="font-size:19px; font-weight:bold; color:#ff8c3a;">&#9888;&#65039; Important information</div>
                </td>
              </tr>
              <tr>
                <td style="padding:4px 22px 18px 22px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:15px; line-height:1.6; color:#d9ccbd;">
                    <tr><td width="22" valign="top" style="color:#f37021; padding:6px 0;">&#9679;</td><td style="padding:6px 0;">Entry will be permitted strictly between 5:30 PM and 6:30 PM. Entry gates will close at 6:30 PM sharp.</td></tr>
                    <tr><td width="22" valign="top" style="color:#f37021; padding:6px 0;">&#9679;</td><td style="padding:6px 0;">Entry is permitted only upon presenting both your College ID Card and this Entry Pass.</td></tr>
                    <tr><td width="22" valign="top" style="color:#f37021; padding:6px 0;">&#9679;</td><td style="padding:6px 0;">This pass is valid for one person only and is strictly non-transferable.</td></tr>
                    <tr><td width="22" valign="top" style="color:#f37021; padding:6px 0;">&#9679;</td><td style="padding:6px 0;">Once you exit the college premises, re-entry will not be permitted.</td></tr>
                    <tr><td width="22" valign="top" style="color:#f37021; padding:6px 0;">&#9679;</td><td style="padding:6px 0;">Outside food, beverages and prohibited items are strictly not allowed inside the venue.</td></tr>
                    <tr><td width="22" valign="top" style="color:#f37021; padding:6px 0;">&#9679;</td><td style="padding:6px 0;">The organising team reserves the right to remove anyone found creating a disturbance or engaging in any act of indiscipline from the college premises.</td></tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Closing -->
        <tr>
          <td class="px" align="center" style="padding:30px 36px 6px 36px; font-family:Arial, Helvetica, sans-serif;">
            <p style="margin:0 0 14px 0; font-size:15px; line-height:1.7; color:#b8aa99;">Kindly adhere to all rules and regulations to ensure a safe and enjoyable event.</p>
            <p style="margin:0 0 18px 0; font-size:16px; line-height:1.7; color:#d9ccbd;">An evening of mystery, chills, thrills and haunting surprises awaits you. Get ready for the spookiest night of the year at JECRC! &#127875;</p>
            <p style="margin:0 0 18px 0; font-size:18px; font-weight:bold; letter-spacing:1px; color:#e0451f;">&#128376;&#65039; Stay spooky, stay safe! &#128376;&#65039;</p>
            <p style="margin:0 0 4px 0; font-size:16px; color:#b8aa99;">We look forward to welcoming you.</p>
            <p style="margin:0; font-size:16px; font-weight:bold; color:#f5ece1;">Student Council, JECRC</p>
          </td>
        </tr>

        <!-- Contact box -->
        <tr>
          <td class="px" style="padding:26px 36px 28px 36px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#211912" style="background-color:#211912; border-radius:12px; font-family:Arial, Helvetica, sans-serif;">
              <tr>
                <td align="center" style="padding:22px 16px;">
                  <div style="font-size:14px; color:#a89a8a; padding-bottom:12px;">Questions? Reach the Student Council:</div>
                  <div style="padding-bottom:8px;"><a href="mailto:studentcouncil@jecrc.ac.in" style="font-size:16px; color:#f37021; text-decoration:underline;">studentcouncil@jecrc.ac.in</a></div>
                  <div><a href="tel:+918239022830" style="font-size:16px; color:#f37021; text-decoration:underline;">+91 82390 22830</a></div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td align="center" style="padding:18px 20px; border-top:1px solid #2e231a; font-family:Arial, Helvetica, sans-serif; font-size:12px; color:#7d7064;">
            You're receiving this email because you registered for Moonlight Mysteries '26.
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
</body>
</html>
`;


const attachments = [
  {
    filename: "HalloweenPass.png",
    content: finalBuffer
  },
  {
    filename: "emailer.png",
    content: emailerBuffer,
    contentId: "emailer"
  }
];


    // 12. SEND EMAIL

    await resendSendEmail(
      student.email,
      emailSubject,
      emailBody,
      attachments
    );


    // 13. EVERYTHING SUCCESSFUL

    await Student.updateOne(
      {
        _id: mId,
        ticketStatus: "PROCESSING"
      },
      {
        $set: {
          ticketStatus: "SENT",
          isPaid: true,
      markedBy: adminId,
      markedAt: new Date()
        }
      }
    );


    console.log(
      `✅ Ticket generated and emailed to ${student.email}`
    );


    return {
      success: true,
      mId: student._id,
      ticketStatus: "SENT"
    };


  } catch (error) {

    // 14. ANYTHING FAILED

    console.error(
      `❌ Ticket processing failed for ${mId}:`,
      error?.message || error
    );


    await Student.updateOne(
      {
        _id: mId
      },
      {
        $set: {
          ticketStatus: "FAILED",
          isPaid: false
        }
      }
    );


    // VERY IMPORTANT:
    // Throw the error so the queue/controller
    // also knows that the job failed.

    throw error;
  }
};