import { BookReview, GoogleFormConfig } from '../types';

export interface CreateFormResult {
  formId: string;
  responderUri: string;
  formUrl: string;
  title: string;
}

export const createBookRatingForm = async (
  accessToken: string,
  formTitle: string = 'Club de Lecture - Notation & Classement de Livres'
): Promise<CreateFormResult> => {
  // Step 1: Create empty form
  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: formTitle,
        documentTitle: formTitle,
      },
    }),
  });

  if (!createRes.ok) {
    const errData = await createRes.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur lors de la création du formulaire (${createRes.status})`);
  }

  const newForm = await createRes.json();
  const formId = newForm.formId;
  const responderUri = newForm.responderUri || `https://docs.google.com/forms/d/e/${formId}/viewform`;
  const formUrl = `https://docs.google.com/forms/d/${formId}/edit`;

  // Step 2: Add comprehensive questions via batchUpdate
  const batchRequests = {
    requests: [
      {
        createItem: {
          item: {
            title: 'Votre nom ou prénom (Lecteur)',
            description: 'Pour identifier vos notes et comparer vos listes avec vos amis',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 0 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Votre adresse e-mail (optionnel)',
            description: 'Pour recevoir le classement mensuel du meilleur livre',
            questionItem: {
              question: {
                required: false,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 1 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Titre du livre',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 2 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Auteur du livre',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 3 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Genre / Catégorie',
            questionItem: {
              question: {
                required: true,
                choiceQuestion: {
                  type: 'RADIO',
                  options: [
                    { value: 'Roman / Fiction générale' },
                    { value: 'Science-Fiction / Fantasy' },
                    { value: 'Thriller / Policier' },
                    { value: 'Historique' },
                    { value: 'Essai / Non-Fiction' },
                    { value: 'Développement Personnel' },
                    { value: 'Biographie / Témoignage' },
                    { value: 'BD / Manga / Graphic Novel' },
                    { value: 'Autre' },
                  ],
                },
              },
            },
          },
          location: { index: 4 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Note globale (sur 10)',
            description: 'Votre appréciation globale du livre de 1 à 10',
            questionItem: {
              question: {
                required: true,
                scaleQuestion: {
                  low: 1,
                  high: 10,
                  lowLabel: 'Décevant (1)',
                  highLabel: 'Chef-d\'œuvre (10)',
                },
              },
            },
          },
          location: { index: 5 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Note de l\'Intrigue & Histoire (sur 10)',
            questionItem: {
              question: {
                required: false,
                scaleQuestion: {
                  low: 1,
                  high: 10,
                  lowLabel: '1',
                  highLabel: '10',
                },
              },
            },
          },
          location: { index: 6 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Note du Style d\'écriture & Plume (sur 10)',
            questionItem: {
              question: {
                required: false,
                scaleQuestion: {
                  low: 1,
                  high: 10,
                  lowLabel: '1',
                  highLabel: '10',
                },
              },
            },
          },
          location: { index: 7 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Note des Émotions & Rythme (sur 10)',
            questionItem: {
              question: {
                required: false,
                scaleQuestion: {
                  low: 1,
                  high: 10,
                  lowLabel: '1',
                  highLabel: '10',
                },
              },
            },
          },
          location: { index: 8 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Mois de lecture',
            description: 'Exemple: Août 2026 ou 2026-08',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 9 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Recommanderiez-vous ce livre à un ami ?',
            questionItem: {
              question: {
                required: true,
                choiceQuestion: {
                  type: 'RADIO',
                  options: [
                    { value: 'Oui, absolument !' },
                    { value: 'Non, pas particulièrement' },
                  ],
                },
              },
            },
          },
          location: { index: 10 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Votre critique / avis personnel',
            description: 'Partagez ce qui vous a marqué, touché ou déplu',
            questionItem: {
              question: {
                required: false,
                textQuestion: { paragraph: true },
              },
            },
          },
          location: { index: 11 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Citation préférée ou phrase mémorable',
            questionItem: {
              question: {
                required: false,
                textQuestion: { paragraph: true },
              },
            },
          },
          location: { index: 12 },
        },
      },
    ],
  };

  try {
    const updateRes = await fetch(`https://forms.googleapis.com/v1/forms/${formId}:batchUpdate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(batchRequests),
    });

    if (!updateRes.ok) {
      console.warn('Batch update warned with status:', updateRes.status);
    }
  } catch (err) {
    console.error('Failed to batch update form questions:', err);
  }

  return {
    formId,
    responderUri,
    formUrl,
    title: formTitle,
  };
};

export const fetchFormDetails = async (
  accessToken: string,
  formId: string
): Promise<any> => {
  const res = await fetch(`https://forms.googleapis.com/v1/forms/${formId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`Impossible de récupérer les informations du formulaire (${res.status})`);
  }
  return res.json();
};

export const fetchFormResponses = async (
  accessToken: string,
  formId: string
): Promise<BookReview[]> => {
  // First, fetch the form structure to map question IDs to question titles
  const formDetails = await fetchFormDetails(accessToken, formId);
  const items = formDetails.items || [];
  
  const questionMap: Record<string, string> = {};
  items.forEach((item: any) => {
    if (item.questionItem?.question?.questionId) {
      questionMap[item.questionItem.question.questionId] = item.title?.toLowerCase() || '';
    }
  });

  const res = await fetch(`https://forms.googleapis.com/v1/forms/${formId}/responses`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Erreur lors de la récupération des réponses (${res.status})`);
  }

  const data = await res.json();
  const responses = data.responses || [];

  const reviews: BookReview[] = responses.map((resp: any, index: number) => {
    const answers = resp.answers || {};
    let reviewerName = 'Lecteur';
    let reviewerEmail = '';
    let bookTitle = 'Livre sans titre';
    let author = 'Auteur Inconnu';
    let genre = 'Roman';
    let rating = 8;
    let plotRating: number | undefined;
    let writingRating: number | undefined;
    let emotionRating: number | undefined;
    let monthYear = '2026-08';
    let recommend = true;
    let reviewComment = '';
    let favoriteQuote = '';

    Object.entries(answers).forEach(([qId, ansObj]: [string, any]) => {
      const qTitle = questionMap[qId] || '';
      const textVal = ansObj.textAnswers?.answers?.[0]?.value || '';

      if (qTitle.includes('nom') || qTitle.includes('prénom') || qTitle.includes('lecteur')) {
        reviewerName = textVal || reviewerName;
      } else if (qTitle.includes('mail') || qTitle.includes('email')) {
        reviewerEmail = textVal;
      } else if (qTitle.includes('titre')) {
        bookTitle = textVal || bookTitle;
      } else if (qTitle.includes('auteur')) {
        author = textVal || author;
      } else if (qTitle.includes('genre') || qTitle.includes('catégorie')) {
        genre = textVal || genre;
      } else if (qTitle.includes('globale') || (qTitle.includes('note') && !qTitle.includes('intrigue') && !qTitle.includes('style') && !qTitle.includes('émotion'))) {
        const num = parseFloat(textVal);
        if (!isNaN(num)) rating = num;
      } else if (qTitle.includes('intrigue') || qTitle.includes('histoire')) {
        const num = parseFloat(textVal);
        if (!isNaN(num)) plotRating = num;
      } else if (qTitle.includes('style') || qTitle.includes('écriture') || qTitle.includes('plume')) {
        const num = parseFloat(textVal);
        if (!isNaN(num)) writingRating = num;
      } else if (qTitle.includes('émotion') || qTitle.includes('rythme')) {
        const num = parseFloat(textVal);
        if (!isNaN(num)) emotionRating = num;
      } else if (qTitle.includes('mois')) {
        monthYear = textVal || monthYear;
      } else if (qTitle.includes('recommand')) {
        recommend = textVal.toLowerCase().includes('oui');
      } else if (qTitle.includes('critique') || qTitle.includes('avis') || qTitle.includes('commentaire')) {
        reviewComment = textVal;
      } else if (qTitle.includes('citation') || qTitle.includes('phrase')) {
        favoriteQuote = textVal;
      }
    });

    return {
      id: resp.responseId || `resp-${index}`,
      responseId: resp.responseId,
      timestamp: resp.createTime || new Date().toISOString(),
      monthYear,
      reviewerName,
      reviewerEmail: reviewerEmail || undefined,
      bookTitle,
      author,
      genre,
      rating,
      plotRating,
      writingRating,
      emotionRating,
      recommend,
      reviewComment,
      favoriteQuote: favoriteQuote || undefined,
    };
  });

  return reviews;
};
