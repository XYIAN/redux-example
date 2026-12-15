import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import {
  Button,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
  type SnackbarCloseReason,
} from "@mui/material";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { toDateKey } from "./dates";
import {
  habitRestored,
  removeHabit,
  toggleCompletion,
  type Habit,
} from "./habitsSlice";
import { selectHabitSummaries, selectHabits } from "./selectors";
import { formatStreak } from "./streak";
import { useToday } from "./useToday";

export const UNDO_TIMEOUT_MS = 6_000;

interface RemovedHabit {
  habit: Habit;
  index: number;
}

export default function HabitList() {
  const dispatch = useAppDispatch();
  const today = useToday();
  const storedHabits = useAppSelector(selectHabits);
  const habits = useAppSelector((state) => selectHabitSummaries(state, today));
  const [removed, setRemoved] = useState<RemovedHabit | null>(null);
  const [undoOpen, setUndoOpen] = useState(false);

  const handleDelete = (index: number) => {
    const habit = storedHabits[index];
    dispatch(removeHabit(habit.id));
    setRemoved({ habit, index });
    setUndoOpen(true);
  };

  const handleUndoClose = (_event: unknown, reason?: SnackbarCloseReason) => {
    // Keep the undo offer while the user interacts with the rest of the page.
    if (reason === "clickaway") return;
    setUndoOpen(false);
  };

  return (
    <>
      {habits.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
          No habits yet. Add one above to start tracking.
        </Typography>
      ) : (
        <Paper variant="outlined">
          <List aria-label="Habits">
            {habits.map((habit, index) => {
              const period =
                habit.frequency === "daily" ? "today" : "this week";
              // The accessible name stays the same in both states, as the
              // ARIA toggle button pattern requires; aria-pressed carries
              // the state.
              const toggleLabel = `${habit.name} done ${period}`;
              return (
                <ListItem
                  key={habit.id}
                  divider
                  secondaryAction={
                    <Tooltip title="Delete">
                      <IconButton
                        edge="end"
                        aria-label={`Delete ${habit.name}`}
                        onClick={() => handleDelete(index)}
                      >
                        <DeleteOutlinedIcon />
                      </IconButton>
                    </Tooltip>
                  }
                >
                  <ListItemIcon>
                    <Tooltip
                      title={
                        habit.completedThisPeriod
                          ? "Mark as not done"
                          : "Mark as done"
                      }
                    >
                      <IconButton
                        edge="start"
                        aria-label={toggleLabel}
                        aria-pressed={habit.completedThisPeriod}
                        color={
                          habit.completedThisPeriod ? "success" : "default"
                        }
                        onClick={() =>
                          // Read the clock at click time: `today` can lag
                          // behind midnight until useToday next re-checks.
                          dispatch(
                            toggleCompletion({
                              id: habit.id,
                              date: toDateKey(new Date()),
                            }),
                          )
                        }
                      >
                        {habit.completedThisPeriod ? (
                          <CheckCircleIcon />
                        ) : (
                          <RadioButtonUncheckedIcon />
                        )}
                      </IconButton>
                    </Tooltip>
                  </ListItemIcon>
                  <ListItemText
                    primary={habit.name}
                    secondary={
                      <Stack
                        component="span"
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center" }}
                      >
                        <Chip
                          component="span"
                          size="small"
                          variant="outlined"
                          label={
                            habit.frequency === "daily" ? "Daily" : "Weekly"
                          }
                        />
                        <span>
                          {formatStreak(habit.streak, habit.frequency)}
                        </span>
                      </Stack>
                    }
                  />
                </ListItem>
              );
            })}
          </List>
        </Paper>
      )}
      <Snackbar
        key={removed?.habit.id}
        open={undoOpen}
        autoHideDuration={UNDO_TIMEOUT_MS}
        onClose={handleUndoClose}
        message={removed ? `Deleted "${removed.habit.name}"` : undefined}
        action={
          removed && (
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                dispatch(habitRestored(removed));
                setUndoOpen(false);
              }}
            >
              Undo
            </Button>
          )
        }
      />
    </>
  );
}
