# RunningCalCount - Health and Fitness Tracker

This project is a simple health and fitness tracker that calculates the calories burned during running or walking. It uses the number of steps taken and the distance covered as input to estimate the calories burned. This application is built using Java Swing for the graphical user interface (GUI).

## Features

- **Track Activity**: Allows users to input the number of steps taken and the distance covered in kilometers.
- **Calories Calculation**: Estimates calories burned based on user input. The formula uses:
  - Calories burned per step: `0.04 calories`
  - Calories burned per kilometer: `0.1 calories`
- **User-friendly Interface**: Simple interface with input fields and a result display.

## Technologies Used

- **Java Swing**: For building the graphical user interface (GUI).
- **Java**: For implementing the business logic and calculations.

## How to Run the Program

1. **Clone or Download the Project**:
   - Clone the repository or download the ZIP file containing the `RunningCalCount.java` file.

2. **Compile the Java Program**:
   - Open a terminal or command prompt and navigate to the folder where the `RunningCalCount.java` file is located.
   - Run the following command to compile the program:
     ```bash
     javac RunningCalCount.java
     ```

3. **Run the Program**:
   - After compilation, run the program using the following command:
     ```bash
     java RunningCalCount
     ```

4. **Input and Calculate**:
   - The program will open a window where you can input the number of steps and the distance you have run or walked.
   - Click the "Track Activity" button to calculate and display the estimated calories burned.

## Example Usage

1. Enter the number of steps you took in the "Steps taken" field (e.g., `1000`).
2. Enter the distance you covered in kilometers (e.g., `2.5` km).
3. Click the "Track Activity" button to calculate and display the calories burned.

### Example:

- **Steps taken**: `1000`
- **Distance**: `2.5 km`
- **Calories burned**: `130.0`

## Code Breakdown

1. **Steps Field**: A `JTextField` for entering the number of steps.
2. **Distance Field**: A `JTextField` for entering the distance covered in kilometers.
3. **Track Button**: A `JButton` that triggers the calculation when clicked.
4. **Result Label**: A `JLabel` to display the calculated calories burned.
5. **Main Calculation Logic**: The method `calculateCaloriesBurned(int steps, double distance)` estimates calories based on user input.

## Methodology

The program calculates calories burned based on two simplified formulas:
- Calories per step: `0.04 calories`
- Calories per kilometer: `0.1 calories`

The total calories burned are the sum of these two components:
- `caloriesBurned = (steps * caloriesPerStep) + (distance * caloriesPerDistance)`

## Future Improvements

- **More Accurate Calculation**: You can refine the calorie calculation by considering user weight and running speed.
- **User Profile**: Add an option to save the user’s profile with weight, which would refine the calorie estimate.
- **Graphs and Data Visualization**: Display graphs to track calories burned over time.


