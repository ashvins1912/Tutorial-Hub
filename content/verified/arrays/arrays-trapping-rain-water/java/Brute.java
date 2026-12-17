import java.io.*;

public class Brute {
    static int solve(int[] h) {
        int total = 0;
        for (int i = 0; i < h.length; i++) {
            int left = 0, right = 0;
            for (int k = 0; k <= i; k++) left = Math.max(left, h[k]);
            for (int k = i; k < h.length; k++) right = Math.max(right, h[k]);
            total += Math.min(left, right) - h[i];
        }
        return total;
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
        while ((line = br.readLine()) != null) out.append(solve(ints(line.split(";", -1)[0]))).append('\n');
        System.out.print(out);
    }
}
