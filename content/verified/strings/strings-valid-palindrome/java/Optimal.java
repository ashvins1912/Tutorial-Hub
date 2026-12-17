import java.io.*;

public class Optimal {
    static boolean solve(String s) {
        int lo = 0, hi = s.length() - 1;
        while (lo < hi) {
            if (!Character.isLetterOrDigit(s.charAt(lo))) lo++;
            else if (!Character.isLetterOrDigit(s.charAt(hi))) hi--;
            else if (Character.toLowerCase(s.charAt(lo)) != Character.toLowerCase(s.charAt(hi))) return false;
            else { lo++; hi--; }
        }
        return true;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0]) ? "true" : "false").append('\n');
        System.out.print(out);
    }
}
