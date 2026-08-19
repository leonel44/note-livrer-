import { EmailNotificationPayload } from '../types';

export const encodeBase64Url = (str: string): string => {
  // UTF-8 safe base64url encoding
  const utf8Bytes = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
    String.fromCharCode(parseInt(p1, 16))
  );
  return btoa(utf8Bytes)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};

export const createEmailMimeString = (
  fromEmail: string,
  toEmails: string[],
  subject: string,
  htmlContent: string
): string => {
  const boundary = `__boundary_${Date.now()}__`;
  const toHeader = toEmails.join(', ');

  const mime = [
    `From: ${fromEmail}`,
    `To: ${toHeader}`,
    `Subject: =?UTF-8?B?${btoa(encodeURIComponent(subject).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16))))}?=`,
    'MIME-Version: 1.0',
    `Content-Type: text/html; charset=UTF-8`,
    'Content-Transfer-Encoding: 8bit',
    '',
    htmlContent,
  ].join('\r\n');

  return mime;
};

export const generateMonthlyRankingHtml = (
  payload: EmailNotificationPayload,
  formUrl?: string,
  sheetUrl?: string
): string => {
  const { monthName, winnerBookTitle, winnerAuthor, winnerScore, topBooks, customNote } = payload;

  const topBooksRows = topBooks
    .map(
      (b) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 12px 16px; font-weight: bold; color: ${b.rank === 1 ? '#d97706' : b.rank === 2 ? '#64748b' : '#b45309'};">
          ${b.rank === 1 ? '🥇 #1' : b.rank === 2 ? '🥈 #2' : b.rank === 3 ? '🥉 #3' : `#${b.rank}`}
        </td>
        <td style="padding: 12px 16px;">
          <strong style="color: #0f172a; font-size: 15px;">${b.title}</strong><br/>
          <span style="color: #64748b; font-size: 13px;">${b.author} • ${b.genre}</span>
        </td>
        <td style="padding: 12px 16px; text-align: right;">
          <span style="background-color: #f1f5f9; padding: 4px 10px; border-radius: 9999px; font-weight: bold; color: #0284c7; font-size: 14px;">
            ⭐ ${b.score}/10
          </span>
          <br/>
          <span style="color: #94a3b8; font-size: 12px;">${b.reviewCount} avis</span>
        </td>
      </tr>
    `
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Classement des Livres - ${monthName}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
      <span style="display: inline-block; background-color: rgba(245, 158, 11, 0.2); color: #fbbf24; padding: 6px 14px; border-radius: 9999px; font-size: 13px; font-weight: 600; margin-bottom: 12px; border: 1px solid rgba(245, 158, 11, 0.4);">
        🏆 PALMARÈS DU MOIS DE ${monthName.toUpperCase()}
      </span>
      <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">Le Meilleur Livre du Mois</h1>
      <p style="margin: 8px 0 0 0; color: #94a3b8; font-size: 14px;">Découvrez les résultats et les scores calculés par notre club de lecture</p>
    </div>

    <!-- Winner Spotlight -->
    <div style="padding: 24px; background-color: #fffbeb; border-bottom: 1px solid #fef3c7; text-align: center;">
      <div style="font-size: 40px; line-height: 1; margin-bottom: 8px;">👑</div>
      <span style="color: #d97706; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Grand Vainqueur</span>
      <h2 style="margin: 4px 0 2px 0; color: #78350f; font-size: 22px;">${winnerBookTitle}</h2>
      <p style="margin: 0 0 12px 0; color: #92400e; font-size: 15px;">par <strong>${winnerAuthor}</strong></p>
      <div style="display: inline-block; background-color: #d97706; color: #ffffff; padding: 6px 16px; border-radius: 9999px; font-weight: bold; font-size: 16px;">
        Score Calculé : ${winnerScore} / 10
      </div>
    </div>

    <!-- Custom note -->
    ${
      customNote
        ? `
      <div style="padding: 16px 24px; background-color: #f1f5f9; border-left: 4px solid #3b82f6; margin: 16px 24px 0 24px; border-radius: 0 8px 8px 0;">
        <p style="margin: 0; color: #334155; font-size: 14px; line-height: 1.5; font-style: italic;">
          "${customNote}"
        </p>
      </div>
    `
        : ''
    }

    <!-- Leaderboard Table -->
    <div style="padding: 24px;">
      <h3 style="margin: 0 0 16px 0; color: #0f172a; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
        Classement Complet • ${monthName}
      </h3>
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="background-color: #f8fafc; color: #64748b; font-size: 12px; text-transform: uppercase;">
            <th style="padding: 8px 16px; border-radius: 6px 0 0 6px;">Rang</th>
            <th style="padding: 8px 16px;">Livre & Auteur</th>
            <th style="padding: 8px 16px; text-align: right; border-radius: 0 6px 6px 0;">Score</th>
          </tr>
        </thead>
        <tbody>
          ${topBooksRows}
        </tbody>
      </table>
    </div>

    <!-- Quick action links -->
    <div style="padding: 0 24px 24px 24px; text-align: center;">
      ${
        formUrl
          ? `
        <a href="${formUrl}" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600; font-size: 14px; margin: 6px;">
          📝 Noter un nouveau livre
        </a>
      `
          : ''
      }
      ${
        sheetUrl
          ? `
        <a href="${sheetUrl}" style="display: inline-block; background-color: #059669; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600; font-size: 14px; margin: 6px;">
          📊 Voir la feuille Google Sheets
        </a>
      `
          : ''
      }
    </div>

    <!-- Footer -->
    <div style="background-color: #f8fafc; padding: 16px 24px; text-align: center; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 12px;">
      Envoyé automatiquement par votre application de Classement & Notation de Livres.<br/>
      Google Forms • Google Sheets • Gmail Integration
    </div>
  </div>
</body>
</html>
  `;
};

export const sendMonthlyRankingEmail = async (
  accessToken: string,
  fromEmail: string,
  payload: EmailNotificationPayload,
  formUrl?: string,
  sheetUrl?: string
): Promise<{ id: string; threadId: string }> => {
  const htmlContent = generateMonthlyRankingHtml(payload, formUrl, sheetUrl);
  const mimeMessage = createEmailMimeString(fromEmail, payload.recipients, payload.subject, htmlContent);
  const rawBase64Url = encodeBase64Url(mimeMessage);

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      raw: rawBase64Url,
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur lors de l'envoi de l'e-mail (${res.status})`);
  }

  return res.json();
};
