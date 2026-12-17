import java.io.*;

public class Optimal {
    static String solve(String s) {
        int bestStart = 0, bestLen = 0;
        for (int centre = 0; centre < 2 * s.length() - 1; centre++) {
            int lo = centre / 2, hi = lo + centre % 2;
            while (lo >= 0 && hi < s.length() && s.charAt(lo) == s.charAt(hi)) { lo--; hi++; }
            int length = hi - lo - 1, start = lo + 1;
            if (length > bestLen || (length == bestLen && start < bestStart)) {
                bestStart = start;
                bestLen = length;
            }
        }
        return s.substring(bestStart, bestStart + bestLen);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0])).append('\n');
        System.out.print(out);
    }
}
