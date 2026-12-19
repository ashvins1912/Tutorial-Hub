import java.io.*;
import java.util.*;

public class Brute {
    static int solve(int[] nums, int m) {
        int n = nums.length;
        if (m < 1 || m > n) return -1;
        int best = Integer.MAX_VALUE;
        for (int mask = 0; mask < (1 << (n - 1)); mask++) {
            if (Integer.bitCount(mask) != m - 1) continue;
            int worst = 0, cur = 0;
            for (int i = 0; i < n; i++) {
                cur += nums[i];
                if (i == n - 1 || ((mask >> i) & 1) == 1) { worst = Math.max(worst, cur); cur = 0; }
            }
            best = Math.min(best, worst);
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
            out.append(String.valueOf(solve(ints(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
