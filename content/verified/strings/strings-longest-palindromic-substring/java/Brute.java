import java.io.*;

public class Brute {
    static boolean isPalindrome(String p) {
        for (int i = 0, j = p.length() - 1; i < j; i++, j--)
            if (p.charAt(i) != p.charAt(j)) return false;
        return true;
    }

    static String solve(String s) {
        String best = "";
        for (int i = 0; i < s.length(); i++)
            for (int j = i + 1; j <= s.length(); j++) {
                String piece = s.substring(i, j);
                if (piece.length() > best.length() && isPalindrome(piece)) best = piece;
            }
        return best;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0])).append('\n');
        System.out.print(out);
    }
}
