import java.io.*;

public class Brute {
    static String solve(String s, String t) {
        String best = null;
        for (int i = 0; i < s.length(); i++)
            for (int j = i + 1; j <= s.length(); j++) {
                String window = s.substring(i, j);
                boolean covers = true;
                for (int c = 0; c < t.length() && covers; c++) {
                    char ch = t.charAt(c);
                    int need = 0, have = 0;
                    for (int k = 0; k < t.length(); k++) if (t.charAt(k) == ch) need++;
                    for (int k = 0; k < window.length(); k++) if (window.charAt(k) == ch) have++;
                    if (have < need) covers = false;
                }
                if (covers && (best == null || window.length() < best.length())) best = window;
            }
        return best == null ? "" : best;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(solve(f[0], f[1])).append('\n');
        }
        System.out.print(out);
    }
}
