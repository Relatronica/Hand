import type { Metadata } from "next";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import { SiteHeader, SiteFooter } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Regole · Lineografo",
  description:
    "Le regole operative di Lineografo: cosa rende un segno umano e verificabile. Non principi da condividere, condizioni da controllare."
};

const rules = [
  {
    title: "Solo gesti reali",
    body: "Ogni contenuto nasce da un gesto registrato nel canvas. Nessun upload, nessuna importazione di file già fatti."
  },
  {
    title: "L'errore resta visibile",
    body: "Vibrazioni e inciampi non vengono corretti automaticamente: sono parte del segno, non difetti da nascondere."
  },
  {
    title: "Il processo è aperto",
    body: "Durata, ritmo e dinamica del tratto accompagnano il contenuto e restano leggibili da chiunque."
  },
  {
    title: "Verificabile, non dichiarato",
    body: "Ogni sessione è firmata e controllabile. Non ti chiediamo di fidarti: puoi verificare."
  },
  {
    title: "Tecnologia al servizio del gesto",
    body: "Gli algoritmi servono solo a confermare che dietro c'è una mano, mai a produrre il contenuto."
  },
  {
    title: "I diritti restano a chi disegna",
    body: "L'autore mantiene la proprietà dell'opera e decide cosa può essere scaricato o riutilizzato."
  },
  {
    title: "Il tempo conta",
    body: "L'interfaccia premia sessioni consapevoli, non la produzione in serie. Fare bene richiede tempo."
  }
];

export default function RegolePage() {
  return (
    <>
      <SiteHeader />
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
        <Chip label="Le regole" color="primary" variant="outlined" />
        <Typography variant="h3" sx={{ mt: 2, mb: 2 }}>
          Le regole, non i principi
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 720 }}>
          Lineografo non chiede di aderire a una causa. Definisce solo le condizioni perché un segno
          possa dirsi umano: regole operative, controllabili su ogni contenuto, non buone intenzioni.
        </Typography>

        <Stack spacing={2} sx={{ mt: 4 }}>
          {rules.map((rule, index) => (
            <Paper
              key={rule.title}
              variant="outlined"
              sx={{ p: 3, display: "flex", gap: 2, alignItems: "flex-start" }}
            >
              <Typography variant="h6" color="primary" sx={{ minWidth: 40, lineHeight: 1.4 }}>
                {String(index + 1).padStart(2, "0")}
              </Typography>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {rule.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {rule.body}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Stack>
      </Container>
      <SiteFooter />
    </>
  );
}
