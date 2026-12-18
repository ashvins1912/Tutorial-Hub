import java.io.*;
import java.util.*;

public class Optimal {
    static boolean fits(int[] p, int cows, int d) {
        int count = 1, last = p[0];
        for (int i = 1; i < p.length; i++)
            if (p[i] - last >= d) { count++; last = p[i]; }
        return count >= cows;
    }

    static int solve(int[] pos, int cows) {
        int n = pos.length;
        if (cows < 2 || cows > n) return -1;
        int[] p = pos.clone();
        Arrays.sort(p);
        int lo = 0, hi = p[n - 1] - p[0];
        while (lo < hi) {
            int mid = (lo + hi + 1) >>> 1;
            if (fits(p, cows, mid)) lo = mid; else hi = mid - 1;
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
