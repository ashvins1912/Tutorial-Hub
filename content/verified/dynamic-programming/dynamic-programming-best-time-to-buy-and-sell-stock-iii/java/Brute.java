import java.io.*;
import java.util.*;

public class Brute {
    static int solve(int[] prices) {
        int n = prices.length, best = 0;
        for (int i1 = 0; i1 < n; i1++)
            for (int j1 = i1 + 1; j1 < n; j1++) {
                int p1 = prices[j1] - prices[i1];
                best = Math.max(best, p1);
                for (int i2 = j1 + 1; i2 < n; i2++)
                    for (int j2 = i2 + 1; j2 < n; j2++)
                        best = Math.max(best, p1 + prices[j2] - prices[i2]);
            }
        return best;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(ints(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
