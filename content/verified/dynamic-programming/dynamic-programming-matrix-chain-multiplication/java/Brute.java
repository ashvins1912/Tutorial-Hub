import java.io.*;
import java.util.*;

public class Brute {
    static int cost(int[] d, int i, int j) {
        if (i == j) return 0;
        int best = Integer.MAX_VALUE;
        for (int k = i; k < j; k++)
            best = Math.min(best, cost(d, i, k) + cost(d, k + 1, j) + d[i] * d[k + 1] * d[j + 1]);
        return best;
    }

    static int solve(int[] dims) {
        int m = dims.length - 1;
        if (m < 1) return 0;
        return cost(dims, 0, m - 1);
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
