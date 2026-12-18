import java.io.*;
import java.util.*;

public class Optimal {
    static int solve(int[] nums, int k) {
        int n = nums.length, m = Math.min(k, n);
        int total = 0;
        for (int x : nums) total += x;
        if (m == n) return total;
        int w = n - m, cur = 0;
        for (int i = 0; i < w; i++) cur += nums[i];
        int smallest = cur;
        for (int i = w; i < n; i++) {
            cur += nums[i] - nums[i - w];
            smallest = Math.min(smallest, cur);
        }
        return total - smallest;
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
