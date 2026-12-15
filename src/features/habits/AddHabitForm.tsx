import {
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
} from "@mui/material";
import { useRef, useState, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addHabit, type Frequency } from "./habitsSlice";
import { selectHabits } from "./selectors";

export const MAX_NAME_LENGTH = 60;

export default function AddHabitForm() {
  const dispatch = useAppDispatch();
  const habits = useAppSelector(selectHabits);
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("daily");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    const isDuplicate = habits.some(
      (habit) => habit.name.toLowerCase() === trimmed.toLowerCase(),
    );
    const problem = !trimmed
      ? "Enter a habit name."
      : isDuplicate
        ? `You already track "${trimmed}".`
        : null;
    if (problem) {
      setError(problem);
      // Move focus to the field so screen readers announce the error, which
      // is linked to the input through aria-describedby.
      inputRef.current?.focus();
      return;
    }
    dispatch(addHabit({ name, frequency }));
    setName("");
    setError(null);
  };

  return (
    <Stack
      component="form"
      aria-label="Add habit"
      noValidate
      onSubmit={handleSubmit}
      spacing={2}
    >
      <TextField
        id="habit-name"
        label="Habit name"
        inputRef={inputRef}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          if (error) setError(null);
        }}
        error={error !== null}
        helperText={error ?? " "}
        required
        fullWidth
        slotProps={{ htmlInput: { maxLength: MAX_NAME_LENGTH } }}
      />
      <FormControl>
        <FormLabel id="habit-frequency-label">Frequency</FormLabel>
        <RadioGroup
          row
          aria-labelledby="habit-frequency-label"
          name="frequency"
          value={frequency}
          onChange={(event) => setFrequency(event.target.value as Frequency)}
        >
          <FormControlLabel value="daily" control={<Radio />} label="Daily" />
          <FormControlLabel value="weekly" control={<Radio />} label="Weekly" />
        </RadioGroup>
      </FormControl>
      <Button
        type="submit"
        variant="contained"
        sx={{ alignSelf: "flex-start" }}
      >
        Add habit
      </Button>
    </Stack>
  );
}
