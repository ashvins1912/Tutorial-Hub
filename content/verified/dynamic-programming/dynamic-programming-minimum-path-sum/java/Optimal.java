import java.io.*;
import java.util.*;

public class Optimal {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static int solve(int[][] g) {
        int m = g.length, n = g[0].length;
        int[] dp = new int[n];
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                int cost = g[r][c];
                if (r == 0 && c == 0) dp[c] = cost;
                else if (r == 0) dp[c] = dp[c - 1] + cost;
                else if (c == 0) dp[c] = dp[c] + cost;
                else dp[c] = Math.min(dp[c], dp[c - 1]) + cost;
            }
        return dp[n - 1];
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
            out.append(String.valueOf(solve(matrix(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
