import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import {
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { removeHabit, toggleCompletion } from "./habitsSlice";
import { selectHabitSummaries } from "./selectors";
import { formatStreak } from "./streak";
import { useToday } from "./useToday";

export default function HabitList() {
  const dispatch = useAppDispatch();
  const today = useToday();
  const habits = useAppSelector((state) => selectHabitSummaries(state, today));

  if (habits.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
        No habits yet. Add one above to start tracking.
      </Typography>
    );
  }

  return (
    <Paper variant="outlined">
      <List aria-label="Habits">
        {habits.map((habit) => {
          const toggleLabel = habit.completedToday
            ? `Undo today's completion of ${habit.name}`
            : `Mark ${habit.name} complete for today`;
          return (
            <ListItem
              key={habit.id}
              divider
              secondaryAction={
                <Tooltip title={`Delete ${habit.name}`}>
                  <IconButton
                    edge="end"
                    aria-label={`Delete ${habit.name}`}
                    onClick={() => dispatch(removeHabit(habit.id))}
                  >
                    <DeleteOutlinedIcon />
                  </IconButton>
                </Tooltip>
              }
            >
              <ListItemIcon>
                <Tooltip title={toggleLabel}>
                  <IconButton
                    edge="start"
                    aria-label={toggleLabel}
                    aria-pressed={habit.completedToday}
                    color={habit.completedToday ? "success" : "default"}
                    onClick={() =>
                      dispatch(toggleCompletion({ id: habit.id, date: today }))
                    }
                  >
                    {habit.completedToday ? (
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
                      label={habit.frequency === "daily" ? "Daily" : "Weekly"}
                    />
                    <span>{formatStreak(habit.streak, habit.frequency)}</span>
                  </Stack>
                }
              />
            </ListItem>
          );
        })}
      </List>
    </Paper>
  );
}
