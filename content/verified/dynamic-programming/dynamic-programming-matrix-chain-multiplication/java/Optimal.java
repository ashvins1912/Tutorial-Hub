import java.io.*;
import java.util.*;

public class Optimal {
    static int solve(int[] d) {
        int m = d.length - 1;
        if (m < 1) return 0;
        int[][] dp = new int[m][m];
        for (int len = 2; len <= m; len++)
            for (int i = 0; i + len - 1 < m; i++) {
                int j = i + len - 1;
                int best = Integer.MAX_VALUE;
                for (int k = i; k < j; k++)
                    best = Math.min(best, dp[i][k] + dp[k + 1][j] + d[i] * d[k + 1] * d[j + 1]);
                dp[i][j] = best;
            }
        return dp[0][m - 1];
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
