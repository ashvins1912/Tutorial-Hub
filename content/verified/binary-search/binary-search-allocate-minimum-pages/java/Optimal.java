import java.io.*;
import java.util.*;

public class Optimal {
    static boolean fits(int[] nums, int m, int cap) {
        int parts = 1, cur = 0;
        for (int x : nums) {
            if (cur + x > cap) { parts++; cur = 0; }
            cur += x;
        }
        return parts <= m;
    }

    static int solve(int[] nums, int m) {
        int n = nums.length;
        if (m < 1 || m > n) return -1;
        int lo = 0, hi = 0;
        for (int x : nums) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (fits(nums, m, mid)) hi = mid; else lo = mid + 1;
        }
        return lo;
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
