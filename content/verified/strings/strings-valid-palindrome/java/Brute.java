import java.io.*;

public class Brute {
    static boolean solve(String s) {
        StringBuilder cleaned = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isLetterOrDigit(c)) cleaned.append(Character.toLowerCase(c));
        }
        return cleaned.toString().equals(new StringBuilder(cleaned).reverse().toString());
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0]) ? "true" : "false").append('\n');
        System.out.print(out);
    }
}
