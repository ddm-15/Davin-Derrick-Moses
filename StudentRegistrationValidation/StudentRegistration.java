import java.util.Scanner;

// Custom exception for when the student is too young to register
class InvalidAgeException extends Exception {
    public InvalidAgeException(String message) {
        super(message);
    }
}

// Custom exception for marks that don't fall in the valid 0-100 range
class InvalidMarksException extends Exception {
    public InvalidMarksException(String message) {
        super(message);
    }
}

// Custom exception for when the name field is left blank
class InvalidNameException extends Exception {
    public InvalidNameException(String message) {
        super(message);
    }
}

public class StudentRegistration {

    // checks all the fields and throws the right exception if something is wrong
    static void registerStudent(String name, int age, String email, double marks)
            throws InvalidAgeException, InvalidMarksException, InvalidNameException {

        if (name.trim().isEmpty()) {
            throw new InvalidNameException("Name cannot be empty.");
        }

        if (age < 17) {
            throw new InvalidAgeException("Age must be 17 or above. You entered: " + age);
        }

        if (marks < 0 || marks > 100) {
            throw new InvalidMarksException("Marks should be between 0 and 100. You entered: " + marks);
        }

        // if we reach here, everything checked out fine
        System.out.println("\nRegistration successful!");
        System.out.println("Name  : " + name);
        System.out.println("Age   : " + age);
        System.out.println("Email : " + email);
        System.out.println("Marks : " + marks);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter student name: ");
        String name = sc.nextLine();

        System.out.print("Enter age: ");
        int age = Integer.parseInt(sc.nextLine().trim());

        System.out.print("Enter email ID: ");
        String email = sc.nextLine();

        System.out.print("Enter marks: ");
        double marks = Double.parseDouble(sc.nextLine().trim());

        try {
            registerStudent(name, age, email, marks);
        } catch (InvalidNameException | InvalidAgeException | InvalidMarksException e) {
            System.out.println("\nRegistration failed: " + e.getMessage());
        } finally {
            System.out.println("\n-- End of registration process --");
        }

        sc.close();
    }
}
