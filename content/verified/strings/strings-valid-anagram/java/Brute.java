import java.io.*;

public class Brute {
    static boolean solve(String s, String t) {
        if (s.length() != t.length()) return false;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            int inS = 0, inT = 0;
            for (int k = 0; k < s.length(); k++) if (s.charAt(k) == c) inS++;
            for (int k = 0; k < t.length(); k++) if (t.charAt(k) == c) inT++;
            if (inS != inT) return false;
        }
        return true;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(solve(f[0], f[1]) ? "true" : "false").append('\n');
        }
        System.out.print(out);
    }
}
