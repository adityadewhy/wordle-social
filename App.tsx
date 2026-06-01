import React, {useState, useEffect} from "react";
import {StyleSheet, Text, View, Pressable, Alert} from "react-native";
import {SafeAreaProvider, SafeAreaView} from "react-native-safe-area-context";

// 1. Import your massive JSON arrays directly
import rawAnswers from "./assets/data/answers.json";
import rawGuesses from "./assets/data/guesses.json";

// Ensure TypeScript knows these are string arrays
const ANSWERS = rawAnswers as string[];
const GUESSES = rawGuesses as string[];

// 2. Create a high-performance Set for instant validation.
// We map everything to uppercase so "aback" from JSON matches "ABACK" typed on the keyboard.
const VALID_GUESSES = new Set(
	[...ANSWERS, ...GUESSES].map((word) => word.toUpperCase()),
);

const getDailyWord = () => {
	const today = new Date();
	const dateNumber =
		today.getFullYear() * 10000 +
		(today.getMonth() + 1) * 100 +
		today.getDate();
	// Get the word based on date, ensure it is uppercase
	return ANSWERS[dateNumber % ANSWERS.length].toUpperCase();
};

const EMPTY_BOARD = [
	["", "", "", "", ""],
	["", "", "", "", ""],
	["", "", "", "", ""],
	["", "", "", "", ""],
	["", "", "", "", ""],
	["", "", "", "", ""],
];

const KEYBOARD_ROWS = [
	["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
	["A", "S", "D", "F", "G", "H", "J", "K", "L"],
	["ENTER", "Z", "X", "C", "V", "B", "N", "M", "⌫"],
];

export default function App() {
	const [targetWord, setTargetWord] = useState("");
	const [board, setBoard] = useState(JSON.parse(JSON.stringify(EMPTY_BOARD)));
	const [cellColors, setCellColors] = useState(
		JSON.parse(JSON.stringify(EMPTY_BOARD)),
	);
	const [keyColors, setKeyColors] = useState<Record<string, string>>({});

	const [currentRow, setCurrentRow] = useState(0);
	const [currentCol, setCurrentCol] = useState(0);

	useEffect(() => {
		setTargetWord(getDailyWord());
	}, []);

	const validateRow = () => {
		const guess = board[currentRow];
		const newCellColors = [...cellColors];
		const rowColors = ["", "", "", "", ""];
		const newKeyColors = {...keyColors};
		let remainingTargetLetters = targetWord.split("");

		for (let i = 0; i < 5; i++) {
			const letter = guess[i];
			if (letter === targetWord[i]) {
				rowColors[i] = "#538d4e";
				remainingTargetLetters[i] = null;
				newKeyColors[letter] = "#538d4e";
			}
		}

		for (let i = 0; i < 5; i++) {
			if (rowColors[i] !== "") continue;

			const letter = guess[i];
			const letterIndex = remainingTargetLetters.indexOf(letter);

			if (letterIndex !== -1) {
				rowColors[i] = "#b59f3b";
				remainingTargetLetters[letterIndex] = null;
				if (newKeyColors[letter] !== "#538d4e") {
					newKeyColors[letter] = "#b59f3b";
				}
			} else {
				rowColors[i] = "#3a3a3c";
				if (
					newKeyColors[letter] !== "#538d4e" &&
					newKeyColors[letter] !== "#b59f3b"
				) {
					newKeyColors[letter] = "#3a3a3c";
				}
			}
		}

		newCellColors[currentRow] = rowColors;
		setCellColors(newCellColors);
		setKeyColors(newKeyColors);

		if (guess.join("") === targetWord) {
			Alert.alert("You Won!", `You guessed it in ${currentRow + 1} attempts!`);
		}
	};

	const handleKeyPress = (key: string) => {
		if (key === "⌫") {
			if (currentCol > 0) {
				const newBoard = [...board];
				newBoard[currentRow][currentCol - 1] = "";
				setBoard(newBoard);
				setCurrentCol(currentCol - 1);
			}
			return;
		}

		if (key === "ENTER") {
			if (currentCol === 5) {
				const guessedWord = board[currentRow].join("");

				// 3. Check our massive Set instead of a hardcoded array
				if (!VALID_GUESSES.has(guessedWord)) {
					Alert.alert("Not in word list", "Please guess a valid English word.");
					return;
				}

				validateRow();

				if (guessedWord !== targetWord) {
					if (currentRow < 5) {
						setCurrentRow(currentRow + 1);
						setCurrentCol(0);
					} else {
						Alert.alert("Game Over", `The word was ${targetWord}`);
					}
				}
			} else {
				Alert.alert("Too short", "Not enough letters");
			}
			return;
		}

		if (currentCol < 5) {
			const newBoard = [...board];
			newBoard[currentRow][currentCol] = key;
			setBoard(newBoard);
			setCurrentCol(currentCol + 1);
		}
	};

	return (
		<SafeAreaProvider>
			<SafeAreaView style={styles.safeArea}>
				<View style={styles.header}>
					<Text style={styles.headerTitle}>WORDLE SOCIAL</Text>
					{/* You can remove this targetWord display once you are done debugging */}
					<Text style={{color: "gray", fontSize: 10}}>
						Target: {targetWord}
					</Text>
				</View>

				<View style={styles.gridContainer}>
					{board.map((row: string[], rowIndex: number) => (
						<View key={`row-${rowIndex}`} style={styles.row}>
							{row.map((letter: string, cellIndex: number) => {
								const isActiveCell =
									rowIndex === currentRow && cellIndex === currentCol;
								const hasLetter = letter !== "";
								const validationColor = cellColors[rowIndex][cellIndex];

								return (
									<View
										key={`cell-${cellIndex}`}
										style={[
											styles.cell,
											{
												borderColor:
													validationColor !== ""
														? validationColor
														: isActiveCell
															? "#ffffff"
															: hasLetter
																? "#565758"
																: "#3a3a3c",
												backgroundColor:
													validationColor !== ""
														? validationColor
														: "transparent",
											},
										]}
									>
										<Text style={styles.cellText}>{letter}</Text>
									</View>
								);
							})}
						</View>
					))}
				</View>

				<View style={styles.keyboardContainer}>
					{KEYBOARD_ROWS.map((row, rowIndex) => (
						<View key={`kbd-row-${rowIndex}`} style={styles.keyboardRow}>
							{row.map((key) => (
								<Pressable
									key={key}
									style={[
										styles.keyButton,
										key === "ENTER" || key === "⌫"
											? styles.keyButtonLarge
											: null,
										{backgroundColor: keyColors[key] || "#818384"},
									]}
									onPress={() => handleKeyPress(key)}
								>
									<Text style={styles.keyText}>{key}</Text>
								</Pressable>
							))}
						</View>
					))}
				</View>
			</SafeAreaView>
		</SafeAreaProvider>
	);
}

const styles = StyleSheet.create({
	safeArea: {flex: 1, backgroundColor: "#121213"},
	header: {
		alignItems: "center",
		paddingVertical: 10,
		borderBottomWidth: 1,
		borderBottomColor: "#3a3a3c",
	},
	headerTitle: {
		color: "#ffffff",
		fontSize: 24,
		fontWeight: "bold",
		letterSpacing: 2,
	},
	gridContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 20,
	},
	row: {flexDirection: "row", marginBottom: 5},
	cell: {
		width: 50,
		height: 50,
		borderWidth: 2,
		justifyContent: "center",
		alignItems: "center",
		marginHorizontal: 3,
	},
	cellText: {color: "#ffffff", fontSize: 22, fontWeight: "bold"},
	keyboardContainer: {paddingBottom: 20, paddingHorizontal: 5},
	keyboardRow: {
		flexDirection: "row",
		justifyContent: "center",
		marginBottom: 8,
	},
	keyButton: {
		paddingVertical: 15,
		marginHorizontal: 3,
		borderRadius: 4,
		minWidth: 32,
		alignItems: "center",
		justifyContent: "center",
	},
	keyButtonLarge: {minWidth: 55},
	keyText: {color: "#ffffff", fontSize: 14, fontWeight: "bold"},
});
