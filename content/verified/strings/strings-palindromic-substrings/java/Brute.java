import java.io.*;

public class Brute {
    static int solve(String s) {
        int count = 0;
        for (int i = 0; i < s.length(); i++)
            for (int j = i + 1; j <= s.length(); j++) {
                boolean palindrome = true;
                for (int a = i, b = j - 1; a < b; a++, b--)
                    if (s.charAt(a) != s.charAt(b)) { palindrome = false; break; }
                if (palindrome) count++;
            }
        return count;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0])).append('\n');
        System.out.print(out);
    }
}
