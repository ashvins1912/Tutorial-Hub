import java.io.*;
import java.util.*;

public class Brute {
    static int daysNeeded(int[] w, int cap) {
        int days = 1, cur = 0;
        for (int x : w) {
            if (cur + x > cap) { days++; cur = 0; }
            cur += x;
        }
        return days;
    }

    static int solve(int[] weights, int days) {
        if (weights.length == 0) return 0;
        if (days < 1) return -1;
        int sum = 0, max = 0;
        for (int x : weights) { sum += x; max = Math.max(max, x); }
        for (int cap = max; cap <= sum; cap++) if (daysNeeded(weights, cap) <= days) return cap;
        return -1;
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
