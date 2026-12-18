import java.io.*;
import java.util.*;

public class Optimal {
    static int solve(int[] nums) {
        int n = nums.length;
        int[] v = new int[n + 2];
        v[0] = 1; v[n + 1] = 1;
        for (int i = 0; i < n; i++) v[i + 1] = nums[i];
        int[][] dp = new int[n + 2][n + 2];
        for (int gap = 2; gap <= n + 1; gap++)
            for (int l = 0; l + gap <= n + 1; l++) {
                int r = l + gap, best = 0;
                for (int k = l + 1; k < r; k++)
                    best = Math.max(best, dp[l][k] + dp[k][r] + v[l] * v[k] * v[r]);
                dp[l][r] = best;
            }
        return dp[0][n + 1];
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
