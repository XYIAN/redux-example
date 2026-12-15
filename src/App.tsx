import {
  Container,
  CssBaseline,
  Stack,
  ThemeProvider,
  Typography,
  createTheme,
} from "@mui/material";
import AddHabitForm from "./features/habits/AddHabitForm";
import HabitList from "./features/habits/HabitList";

const theme = createTheme({ colorSchemes: { dark: true } });

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={4}>
          <header>
            <Typography variant="h4" component="h1">
              Habit Tracker
            </Typography>
            <Typography color="text.secondary">
              Track daily and weekly habits and keep your streaks going.
            </Typography>
          </header>
          <AddHabitForm />
          <HabitList />
        </Stack>
      </Container>
    </ThemeProvider>
  );
}
